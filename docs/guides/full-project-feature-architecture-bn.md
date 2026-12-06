# EduNexus — পূর্ণ Architecture ও Feature Walkthrough

এই গাইডে system চালু করা থেকে account, classroom, coursework, exam, messaging, AI Tutor এবং production deployment পর্যন্ত দেখানো হয়েছে। উদাহরণ হিসেবে **Digital Logic Design** class ধরে এগোলে প্রতিটি feature-এর উদ্দেশ্য, request flow ও data কোথায় থাকে একসঙ্গে বোঝানো যায়।

## ১. স্যারকে প্রথমে কী বলব

> EduNexus হলো একটি classroom management ও assessment platform। Teacher class পরিচালনা করেন, coursework দেন, exam নেন এবং results review করেন। Student class join করে, materials পড়ে, assignment ও exam জমা দেয়, message করে এবং class sources থেকে AI Tutor-এর সাহায্য নেয়। Next.js ব্যবহারকারীর interface দেয়। Go backend অনুমতি ও business rules যাচাই করে। PostgreSQL মূল records রাখে, আর file storage documents ও attachments রাখে।

## ২. পুরো system এক নজরে

```mermaid
flowchart TB
    Teacher["Teacher / co-teacher"] --> Browser["Browser"]
    Student["Student"] --> Browser
    Teacher --> Android["Android WebView app"]
    Student --> Android
    Extension["Chrome / Edge Exam Monitor"] -->|Exam events| Browser
    Browser <-->|Local cache ও drafts| Offline[("Service Worker + IndexedDB")]

    Browser -->|Local| Web["Next.js · React · TypeScript"]
    Browser -->|Production| Edge["Caddy · HTTPS"]
    Android -->|Hosted web app| Edge
    Edge -->|Pages ও assets| Web
    Edge -->|API ও WebSocket| API["Go Fiber API"]
    Web -->|Local /api proxy| API

    API --> Auth["Account ও security"]
    API --> Class["Classroom, institution ও enrollment"]
    API --> Course["Materials, assignments, attendance ও workspace"]
    API --> Exam["Question bank, exam, runner ও monitoring"]
    API --> Review["Grades, analytics, reports ও rechecks"]
    API --> Comms["Messaging, calls ও notifications"]
    API --> Tutor["AI Tutor"]

    Auth --> DB[("PostgreSQL · primary records")]
    Class --> DB
    Course --> DB
    Exam --> DB
    Review --> DB
    Comms --> DB
    Tutor --> DB
    Course --> Files[("Backend upload storage")]
    Comms --> Files
    Tutor -->|Read attached PDFs| Files
    Exam <-->|Code ও output| Runner["Docker runner"]
    Tutor <-->|Question, sources ও response| Model["OpenAI Responses API"]
    Auth --> Mail["Brevo SMTP"]
    Comms --> Mail
    Comms --> Push["Optional Web Push / Android FCM"]
    Push --> Android
```

Frontend route ও component থেকে TypeScript service API call করে। Go router request-টা সঠিক handler-এ পাঠায়। Handler authenticated user, classroom access এবং feature-specific rules দেখে database বা storage ব্যবহার করে। Response পেলে frontend সংশ্লিষ্ট screen update করে। [Frontend routes](../../frontend/app) · [API services](../../frontend/services) · [Go router](../../backend/internal/platform/router/router.go)

## ৩. System startup ও local development

| অংশ | কী চালাই | কী হয় |
| --- | --- | --- |
| Local infrastructure | Project root-এ `docker compose up` | PostgreSQL, Redis ও MinIO containers চালু হয়। Compose-এ service থাকলেই প্রতিটি feature সেটি ব্যবহার করে ধরে নেওয়ার প্রয়োজন নেই। |
| Backend | `backend` directory-তে `go run .` | Startup config পড়ে, PostgreSQL connection ও JWT service তৈরি করে, Fiber routes চালু করে। Default port `8080`। |
| Frontend | `frontend` directory-তে `npm run dev` | Next.js local UI serve করে। সাধারণত `3000` port। Local `/api` handler request Go API-তে forward করে। |
| Production frontend test | `npm run build`, তারপর `npm run start` | Route আগে থেকেই compile হয়। Dev-mode compilation delay থেকে আলাদা করে page responsiveness পরীক্ষা করা যায়। |

**দেখানোর উদাহরণ** — Settings screen খোলার সময় browser UI পায়। Protected profile request Go backend-এ যায়। Backend access token যাচাই করে PostgreSQL থেকে ওই user-এর profile পাঠায়। [Local Compose](../../docker-compose.yml) · [Go main](../../backend/main.go) · [API bootstrap](../../backend/internal/platform/bootstrap/api.go) · [Next.js settings](../../frontend/package.json)

## ৪. Account, profile এবং security

```mermaid
sequenceDiagram
    actor U as User
    participant W as Next.js
    participant G as Go Auth API
    participant D as PostgreSQL
    participant M as Brevo SMTP
    U->>W: Registration form পূরণ
    W->>G: Register request
    G->>D: bcrypt password hash ও verification token hash save
    G->>M: Verification link পাঠাও
    M-->>U: Email
    U->>W: Verification link খুলুন
    W->>G: Verification token পাঠাও
    G->>D: Token, expiry ও use status যাচাই
    U->>W: Email ও password দিয়ে login
    W->>G: Login request
    G->>D: Credentials, account ও session যাচাই
    G-->>W: Access token ও refresh token
    W-->>U: Protected dashboard
```

- **Registration ও verification** — Form validation-এর পর account save হয়। Password bcrypt দিয়ে hash করা হয়। Email link-এর random token-এর hash, মেয়াদ এবং ব্যবহারের অবস্থা backend যাচাই করে। Unverified account থেকে verification email আবার চাওয়া যায়।
- **Login, refresh ও sign out** — Valid login-এ Go signed access JWT ও refresh token দেয়। Protected request-এ access token যায়। Refresh flow active session যাচাই করে নতুন pair বানায় এবং আগের refresh token rotate করে। Session management ও sign out-এর নিজস্ব flow আছে।
- **Forgot password** — Backend valid account-এর জন্য expiring reset token তৈরি করে এবং email পাঠায়। Reset link-এর token যাচাই হলে নতুন password hash save হয়। Public response দিয়ে account existence প্রকাশ কমানো হয়।
- **Profile ও account settings** — Name, phone ও avatar update করা যায়। Password change, account sessions ও optional two-step verification আলাদা controls দিয়ে পরিচালনা করা হয়। Sign-in ও registration form-এ password visibility control আছে।
- **Authentication ও authorization** — Authentication ব্যবহারকারীকে শনাক্ত করে। Authorization দেখে তিনি ওই classroom, attempt, grade বা conversation-এ নির্দিষ্ট কাজ করতে পারবেন কি না।

[Auth routes](../../backend/internal/auth/routes/routes.go) · [Account security](../../backend/internal/auth/service/account_security.go) · [Email templates](../../backend/internal/auth/service/account_email.go) · [Settings UI](../../frontend/components/settings/settings-content.tsx)

## ৫. Dashboard থেকে classroom enrollment

```mermaid
flowchart LR
    Dash["Dashboard · teaching / learning"] --> Create["Teacher creates class"]
    Create --> Policy["Join policy ও optional sections"]
    Policy --> Code["Code / join link / QR"]
    Policy --> Invite["Email invitation"]
    Code --> Check{"Join policy"}
    Check -->|Direct| Member["Class membership"]
    Check -->|Approval required| Review["Teacher reviews request"]
    Review -->|Approve| Member
    Invite -->|Student accepts| Member
    Member --> Stream["Class stream, classwork ও people"]
```

| Feature | কীভাবে কাজ করে |
| --- | --- |
| Dashboard ও classroom navigation | Teacher-এর তৈরি class ও student-এর joined class আলাদা workspace-এ আসে। Class থেকে stream, classwork, people, attendance, exam, results, analytics ও Tutor-এর মতো section খোলা যায়। |
| Join policy | Teacher direct join, approval বা invitation-ভিত্তিক access configure করতে পারেন। Join code-এর মেয়াদ ও current policy backend যাচাই করে। |
| Invitations ও onboarding | Email invitation, join link, QR এবং roster/bulk tools onboarding সহজ করে। Invitation গ্রহণ বা teacher approval-এর পর membership তৈরি হয়। |
| Roles ও delegation | Class owner ও co-teacher-এর ক্ষমতা permission অনুযায়ী আলাদা। Student-এর read, submit ও messaging access নির্দিষ্ট class-এ সীমিত। |
| Sections ও roll audience | Teacher section, odd/even roll, range বা custom selection দিয়ে target করতে পারেন। Targeting বেছে না নিলে everyone আচরণ প্রযোজ্য। |
| Institutions ও semesters | Institution workspace এবং semester grouping optional। Semester archive/rollover নতুন cohort-এর কাজ গুছাতে সাহায্য করে। Class membership ও institution membership আলাদা authorization context। |

[Classroom backend](../../backend/internal/classroom) · [Enrollment guide](./class-enrollment.md) · [Sections ও audience](./roll-audiences.md) · [Semesters](./semester-reviews.md)

## ৬. Stream, materials, assignments ও academic review

```mermaid
flowchart LR
    Teacher["Teacher authoring"] --> Content["Announcement, material বা assignment"]
    Content --> Publish{"Publish timing"}
    Publish -->|Publish now| Visible["Eligible students দেখতে পায়"]
    Publish -->|Scheduled| Visible
    Visible --> Draft["Student reads বা answer draft করে"]
    Draft --> Submit["Backend validates final submission"]
    Submit --> Grade["Teacher grades ও feedback দেয়"]
    Grade --> Student["Student sees released feedback / score"]
    Student --> Recheck["Optional recheck request"]
    Grade --> Progress["Gradebook, progress ও reports"]
```

| Feature | Teacher ও student flow | Backend-এ কী হয় |
| --- | --- | --- |
| Stream ও announcements | Teacher post compose করেন। Student class stream-এ দেখে। | Classroom access, audience ও publication time প্রয়োগ হয়। Schedule করা content সময় হলে visible হয়। |
| Materials | Teacher file ও description দেন। Student preview বা download করে। | File upload storage-এ থাকে। Classroom, filename, owner ও visibility-র record database-এ থাকে। Teacher-authored accessible text থাকলে পড়া ও search-এ ব্যবহার করা যায়। |
| Topics ও classwork | Teacher topics-এর ভেতর materials ও assignments গুছিয়ে রাখেন। | Classwork query eligible items একসঙ্গে সাজিয়ে পাঠায়। |
| Assignment ও revisions | Teacher instructions, deadline ও rubric দেন। Student text বা attachments submit করে। | Deadline, student accommodation, eligibility এবং current version যাচাই করে submission save হয়। |
| Grading ও feedback | Teacher marks, rubric ও feedback দেন। প্রয়োজনে bulk grading/import ব্যবহার করেন। | Individual records এবং gradebook update হয়। Release rule অনুযায়ী student ফল দেখতে পায়। |
| Attendance | Teacher attendance নেন। Student নিজের attendance ও progress দেখতে পারে। | Attendance record class ও student অনুযায়ী থাকে। Teacher aggregate ও student-specific view আলাদা। |
| Recheck ও activity history | Student review চায়। Teacher decision ও reason দেন। | Request, review state ও history সংরক্ষিত হয়। গুরুত্বপূর্ণ teacher actions activity history-তে দেখা যায়। |
| Analytics ও reports | Teacher question performance, progress ও academic reports দেখেন। | Submission, attempts, grades ও attendance থেকে statistics তৈরি হয়। |
| Assignment similarity | Teacher একই assignment-এর selected students-এর সর্বশেষ text answers compare করেন। | শব্দের মিল থেকে review score আসে। Teacher note রাখতে পারেন। Coding exam-এর source files এই assignment check-এর আওতায় পড়ে না। |

[Learning routes](../../backend/internal/learning/handler.go) · [Assignments](../../backend/internal/learning/assignments.go) · [Gradebook](../../backend/internal/learning/gradebook.go) · [Assignment similarity](../../backend/internal/learning/similarity.go) · [Activity history](../../backend/internal/learning/activity.go)

## ৭. Question bank, import ও exam authoring

1. Teacher question bank-এ MCQ, theory বা coding question তৈরি করেন। Topic, difficulty, marks, options ও answer key question-এর ধরন অনুযায়ী থাকে।
2. Supported file থেকে import করলে browser প্রথমে data পড়ে। Selectable PDF বা DOCX থেকে text extract হয়। Scanned pages-এর জন্য OCR flow আছে। CSV, TSV, JSON, TXT/Aiken ও XLSX নিজ নিজ parser দিয়ে পড়ে।
3. **Editable preview**-তে teacher question, choices ও answer key মিলিয়ে save করেন। OCR থেকে ভুল text আসতে পারে। যেখানে answer key নেই, সেখানে teacher preview থেকে সেটি পূরণ করেন।
4. Exam draft-এ questions, starting/ending time, duration, audience, instructions ও available monitoring settings দেওয়া হয়। Readiness check ও set preview teacher-কে publish করার আগে configuration যাচাই করতে সাহায্য করে।
5. Publish-এর পরে student eligibility ও access rules মেনে exam দেখতে পায়। Mobile MCQ access teacher-এর setting সাপেক্ষে। Coding exam desktop-oriented।

```mermaid
flowchart LR
    Input["Manual authoring বা file upload"] --> Parse["Parser / OCR"]
    Parse --> Preview["Editable preview"]
    Preview --> Bank["Validated question bank"]
    Bank --> Draft["Exam draft ও settings"]
    Draft --> Readiness["Readiness / question set review"]
    Readiness --> Publish["Published exam"]
```

[Document parsers](../../frontend/lib/question-import-files.ts) · [OCR](../../frontend/lib/question-ocr.ts) · [Question bank API](../../backend/internal/exam/question_bank.go) · [Readiness](../../backend/internal/exam/readiness.go)

## ৮. Student exam থেকে result release

```mermaid
sequenceDiagram
    actor S as Student
    participant W as Exam UI
    participant G as Go Exam API
    participant D as PostgreSQL
    participant R as Docker Runner
    S->>W: Start exam
    W->>G: Access ও start request
    G->>D: Eligibility ও attempt state যাচাই
    G-->>W: Questions, attempt ও deadline
    W->>G: Autosave answers
    G->>D: Current attempt revision save
    opt Coding question
        S->>W: Run code
        W->>G: Workspace, entry file ও stdin
        G->>R: Compile ও execute
        R-->>W: Go API-এর মাধ্যমে output
    end
    S->>W: Final submit
    W->>G: Submit request
    G->>D: Deadline ও state যাচাই করে final attempt save
    G-->>W: Submission receipt
```

- **Start ও resume** — Backend membership, audience, time window এবং attempt status যাচাই করে। Network ফেরার পর eligible attempt resume করা যায়। Browser countdown server deadline-এর display।
- **Autosave ও submit** — Draft save এবং final submit আলাদা। Revision check পুরোনো save দিয়ে নতুন answer overwrite হওয়া ঠেকায়। Submit-এর সময়েও backend current state যাচাই করে।
- **MCQ ও theory** — MCQ scoring canonical answer key থেকে হয়। Shuffled option display-এর সঙ্গে canonical key-এর সম্পর্ক রাখা হয়। Theory ও coding answers teacher assessment-এ যেতে পারে।
- **Coding workstation** — Monaco editor-এ files, entry file ও stdin নিয়ে কাজ করা যায়। Runner network বন্ধ রেখে constrained Docker container-এ code চালায়। CPU, memory ও process limits আছে। Run output দেখা আর final answer submit আলাদা কাজ।
- **Result** — Teacher submissions এবং marks review করেন। Result release rules অনুযায়ী student score ও feedback দেখে। Assessment workflow-এ answer review ও marksheet export-এর সুবিধা আছে।

[Attempt routes](../../backend/internal/exam/handler.go) · [Recovery](../../backend/internal/exam/recovery.go) · [Coding runner](../../backend/internal/exam/workspace_phase6.go) · [Answer review](../../backend/internal/exam/answer_review.go) · [Marksheet](../../backend/internal/exam/marksheet_styled.go)

## ৯. Browser exam monitoring

```mermaid
flowchart LR
    Consent["Student consents for an exam"] --> Ext["Browser extension session"]
    Ext --> Events["Tab / window activity, return duration<br/>Supported-site events ও exam paste"]
    Events --> API["Go validates event ও attempt"]
    API --> DB[("Monitoring timeline")]
    Heartbeat["Server heartbeat gap"] --> DB
    DB --> Review["Teacher-only evidence review"]
```

Extension exam session scope-এ কাজ করে। Browser focus হারানো, অন্য tab-এ যাওয়া, exam-এ ফিরে আসা ও কিছু supported-site evidence event timeline-এ দেখা যায়। Server heartbeat gap থেকেও interruption record হতে পারে। একই site-এর দ্রুত duplicate AI prompt report-এ collapse হয়।

রেকর্ড করা **১০ সেকেন্ড বা বেশি gap-এর পর ৩০ সেকেন্ডের মধ্যে paste** হলে এবং matching observed copy না মিললে teacher review flag দেখতে পান। Browser clipboard-এর source app জানে না। WhatsApp বা অন্য app ব্যবহারের সিদ্ধান্ত timeline একা দিতে পারে না। [Browser-only exam guide](./browser-only-exams.md) · [Extension background](../../chrome-extension/background.js) · [Monitoring report](../../backend/internal/exam/phase11.go)

## ১০. Messaging, media, calls ও notifications

```mermaid
sequenceDiagram
    actor A as Sender
    actor B as Receiver
    participant G as Go Messaging API
    participant D as PostgreSQL
    participant W as WebSocket
    A->>G: Send message বা attachment request
    G->>G: Conversation ও moderation rules যাচাই
    G->>D: Message record save
    G-->>W: Realtime update
    W-->>B: Client refreshes conversation
    B->>G: Read state update
```

| Feature | ভেতরে কী হয় |
| --- | --- |
| Class messaging | Class-scoped teacher/student conversation permission যাচাই করে message save হয়। WebSocket দ্রুত update দেয়। Reconnect-এর পরে client persisted conversation আবার fetch করতে পারে। |
| Rich messages | Text, file, voice, emoji, reply ও reactions conversation-এর সঙ্গে যুক্ত হয়। Attachments file storage-এ যায়। |
| Conversation tools | Pin, stars/saved messages, mute, theme, search, shared media, unread state ও upload retry conversation flow-এর অংশ। Shared controls ও personal preferences-এর scope আলাদা। |
| Moderation | Teacher class বা নির্দিষ্ট student-এর messaging permissions নিয়ন্ত্রণ করতে পারেন। Backend sender ও conversation permission যাচাই করে। |
| Voice/video calls | Go call signaling দিয়ে offer, answer ও ICE তথ্য আদানপ্রদান করে। Audio/video WebRTC peer path দিয়ে যায়। প্রয়োজন হলে configured TURN relay ব্যবহৃত হয়। HTTPS ও media permission দরকার। |
| Notifications | Event থেকে in-app notification তৈরি হয়। Preference, reminders ও digest settings অনুযায়ী delivery হতে পারে। SMTP email, Web Push ও Android FCM প্রত্যেকটির provider setup আলাদা। |

[Messaging code](../../backend/internal/messaging) · [Realtime](../../backend/internal/realtime) · [Calling](../../backend/internal/calling) · [Notification code](../../backend/internal/notifications)

## ১১. Class AI Tutor

```mermaid
flowchart LR
    Teacher["Teacher adds source"] --> Sources["Typed text, uploaded file text<br/>বা existing class material"]
    Student["Student sends question"] --> Check["Go checks classroom, exam state ও usage"]
    Sources --> Check
    Check --> Context["Select authorized sources ও excerpts"]
    Context --> Provider["OpenAI Responses API"]
    Provider --> Validate["Validate answer ও citation IDs"]
    Validate --> Save[("Private question / answer history")]
    Save --> UI["Latest answer above Sources ও composer"]
```

Teacher text লিখতে পারেন, selectable-text PDF/TXT/Markdown থেকে text যোগ করতে পারেন, অথবা existing material link করতে পারেন। Direct file upload-এ selectable text extract হয়। Material PDF Tutor-এর configured limit-এর মধ্যে হলে backend PDF input হিসেবে পাঠাতে পারে। তাই scan আর selectable-text document-এর flow আলাদা।

প্রশ্নের আগে backend classroom access ও active-exam restriction যাচাই করে। User source বেছে নিতে পারেন, অথবা backend matching sources বেছে নেয়। Server `OPENAI_API_KEY` ও `OPENAI_MODEL` ব্যবহার করে Responses API call করে। Tutor citation IDs supplied sources-এর সঙ্গে মিলিয়ে answer ও private history save করে। API key frontend bundle-এ যায় না। [Tutor backend](../../backend/internal/learning/tutor.go) · [Tutor UI](../../frontend/components/classroom/ai-tutor.tsx) · [Direct source upload](../../frontend/lib/tutor-source-file.ts)

## ১২. Personal workspace, accessibility ও offline

- **Calendar, planner ও task inbox** — Exam, assignment deadline ও reminders এক জায়গায় খুঁজে পাওয়া যায়। Schedule conflict tools planning-এর সময় overlapping items খুঁজতে সাহায্য করে।
- **Search ও progress** — Search থেকে permission অনুযায়ী relevant classes বা content পাওয়া যায়। Progress view student-এর নিজস্ব coursework, attendance ও marks দেখাতে পারে।
- **Personal workspace, files, storage ও trash** — Private notes, checklists ও files নিজের workspace-এ থাকে। Storage controls এবং recoverable item-এর restore flow আলাদা।
- **Accessibility ও UI preferences** — App-এ theme, ভাষা এবং reading preferences আছে। Materials-এর জন্য teacher-authored accessible text/captions যোগ করা যায়।
- **Saved work ও offline** — Service Worker এবং IndexedDB আগে save করা work পড়ার সুবিধা দেয়। Assignment draft স্থানীয়ভাবে রাখা যায়। Internet ফিরে এলে submit বা sync-এর সময় permission, deadline ও revision rules আবার প্রযোজ্য হয়।
- **Android wrapper** — Android app WebView-তে hosted interface চালায়। Native push ও release/update capability deployment configuration-এর ওপর নির্ভর করে।

[Personal workspace](../../backend/internal/learning/personal_workspace.go) · [Calendar](../../backend/internal/learning/calendar.go) · [Search](../../backend/internal/learning/search.go) · [Offline store](../../frontend/lib/offline-store.ts) · [Android app](../../android-app)

## ১৩. Data model এবং security কোথায় বসে

```mermaid
flowchart LR
    U["User"] --> M["Class membership ও role"]
    C["Classroom"] --> M
    C --> A["Assignment"]
    A --> S["Student submission ও grade"]
    C --> E["Exam"]
    E --> AT["Exam attempt"]
    AT --> EV["Monitoring events ও results"]
    C --> V["Conversation"]
    V --> MSG["Messages ও attachments"]
    C --> TS["Tutor sources"]
    U --> TH["Private Tutor history"]
    TS --> TH
```

| Boundary | যাচাই |
| --- | --- |
| Browser থেকে Go | Request validation, authentication ও প্রয়োজন অনুযায়ী rate limits। |
| Account থেকে classroom | Membership, role, audience, staff permission ও ownership। |
| Classroom থেকে files | File access সংশ্লিষ্ট class এবং parent item-এর permission দিয়ে নির্ধারিত। |
| Student থেকে exam | Eligibility, server timing, attempt state ও submission rules। |
| Go থেকে code runner | Docker isolation, non-root process, network disabled এবং resource limits। |
| Go থেকে provider | SMTP ও OpenAI credentials server-side config-এ থাকে। |
| Production network | Caddy HTTPS, configured headers ও API routing পরিচালনা করে। |

Diagram-এ relationship বোঝানো হয়েছে। Exact table ও foreign key জানতে migrations দেখাও। [Migrations](../../database/migrations) · [Security walkthrough](./security-and-judge-bn.md) · [Production edge](../../deploy/Caddyfile)

## ১৪. Deployment, release, backup ও CI

```mermaid
flowchart LR
    Repo["GitHub repository"] --> CI["GitHub Actions"]
    CI --> Quality["Go ও frontend checks"]
    CI --> Android["Android build"]
    CI --> Restore["Recovery verification"]
    Compose["Production Docker Compose"] --> Caddy["Caddy HTTPS"]
    Caddy --> Next["Next.js frontend"]
    Caddy --> Go["Go API"]
    Go --> PG[("PostgreSQL volume")]
    Migrations["Migration job"] --> PG
    PG --> Backup["Database backups"]
    Backup --> Restore
```

- **Build** — Go API ও Next.js frontend-এর আলাদা Dockerfile আছে। Android app-এর নিজস্ব build workflow আছে।
- **Deployment** — Production Compose frontend, API, database, migration, edge proxy ও backup services গুছিয়ে চালায়। TURN ও exam runner-এর জন্য আলাদা Compose configuration পাওয়া যায়।
- **Persistence** — PostgreSQL data volume এবং upload storage restart-এর পরও records/files রাখার জন্য ব্যবহৃত হয়। Database backup আর upload file backup-এর scope যাচাই করে বোঝাতে হবে।
- **Quality checks** — GitHub workflow-তে frontend/Go checks, dependency audit, Android build, deployment validation এবং recovery verification আছে।

[Production config](../../deploy/compose.yml) · [Deployment guide](../../deploy/README.md) · [Quality workflow](../../.github/workflows/quality.yml) · [Recovery workflow](../../.github/workflows/recovery.yml)

## ১৫. স্যারকে demo দেওয়ার ক্রম

1. **বড় architecture diagram** দেখিয়ে browser → Go → PostgreSQL explain করো।
2. **Login ও Settings** দিয়ে authentication ও authorization-এর পার্থক্য বলো।
3. **Teacher classroom** থেকে invitation, materials ও assignment publish দেখাও।
4. **Student view** থেকে class join, material পড়া ও answer submit দেখাও।
5. **Exam** থেকে question bank, publish, start, autosave, coding Run, final Submit ও result দেখাও।
6. **Teacher review** থেকে marks, analytics, recheck এবং browser evidence explain করো।
7. **Messaging ও AI Tutor** দেখিয়ে WebSocket এবং OpenAI flow বোঝাও।
8. **Production diagram** দিয়ে Caddy, Docker Compose, migrations, backup ও CI-এর ভূমিকা বলে শেষ করো।

### এক মিনিটে বলার ছোট diagram

```mermaid
flowchart LR
    User["Teacher / Student"] --> UI["Web / Android"]
    UI <-->|Requests ও responses| API["Go backend<br/>Permissions ও rules"]
    API <--> Data[("PostgreSQL ও file storage")]
    API <--> Services["Docker runner · OpenAI · SMTP"]
    Extension["Exam Monitor Extension"] -->|Exam evidence| UI
```

**শেষের বক্তব্য** — EduNexus-এ একটি class-এর setup থেকে coursework, exam, grading ও feedback পর্যন্ত একই system-এ চলে। UI interaction দেখায়, backend নিয়ম কার্যকর করে এবং data layer records সংরক্ষণ করে। Code execution, email ও AI-এর মতো বিশেষ কাজ নিজ নিজ service দিয়ে হয়।

আরও code-level walkthrough ও security প্রশ্নের জন্য [Codebase walkthrough](./codebase-walkthrough-bn.md) এবং [Security ও judge guide](./security-and-judge-bn.md) দেখুন।
