"use client";
import {ConversationBlock} from "./message-moderation";
import {ConversationLibrary} from "./conversation-library";
import {ConversationMute} from "./conversation-tools";
import { useRealtimeStore } from "@/store/realtime-store";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Palette, Search } from "lucide-react";
import { ChatThemePicker } from "./chat-theme-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { messaging, type ChatTheme } from "@/services/messaging";
import { useAuthStore } from "@/store/auth-store";
import { examError } from "@/services/exams";

export function useMessageSettings(classId: string) {
  const connected = useRealtimeStore((s) => s.connected);
  const user = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: ["messaging-settings", user, classId],
    queryFn: () => messaging.settings(classId),
    enabled: !!classId,
    refetchInterval: connected ? false : 5000,
    refetchIntervalInBackground: false,
  });
}
export function MessageSettings({
  classId,
  thread,
  peerId,
}: {
  classId: string;
  thread?: string;
  peerId?: string;
}) {
  const connected = useRealtimeStore((s) => s.connected);
  const user = useAuthStore((s) => s.user?.id);
  const query = useMessageSettings(classId);
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [draftTheme, setDraftTheme] = useState<ChatTheme|"">("");
  const override = useQuery({
    queryKey: ["message-theme", user, classId, thread],
    queryFn: () => messaging.theme(classId, thread!),
    enabled: !!thread,
    refetchInterval: connected ? false : 5000,
    refetchIntervalInBackground: false,
  });
  const selected = thread ? override.data?.theme??"" : query.data?.theme??"violet";
  async function save(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await Promise.all([
        client.invalidateQueries({
          queryKey: ["messaging-settings", user, classId],
        }),
        client.invalidateQueries({
          queryKey: ["message-theme", user, classId],
        }),
      ]);
      return true;
    } catch (e) {
      setError(examError(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  const students = (query.data?.students ?? []).filter(
    (s) =>
      (!peerId || s.id === peerId) &&
      `${s.name} ${s.roll}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <button
        type="button"
        className="en-icon-button"
        disabled={query.isPending||!!thread&&override.isPending}
        aria-label={
          thread ? "Conversation settings" : "Class messaging settings"
        }
        onClick={() => {setDraftTheme(selected);setOpen(true);}}
      >
        <Palette size={20} />
      </button>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!busy) {
            setOpen(value);
            setError("");
          }
        }}
      >
        <DialogContent className="en-message-settings en-message-settings-studio">
          <DialogHeader>
            <DialogTitle>
              {thread ? "Conversation settings" : "Class messaging"}
            </DialogTitle>
            <DialogDescription>
              {thread
                ? "Choose a shared background for this conversation."
                : "Choose the shared default background for this class inbox."}{" "}
              Changes are shared with everyone in the conversation.
            </DialogDescription>
          </DialogHeader>
          {thread && <details className="en-conversation-details"><summary>Conversation tools</summary><ConversationBlock classId={classId} thread={thread}/><ConversationMute classId={classId} thread={thread}/><ConversationLibrary classId={classId} thread={thread}/>
            <div className="en-conversation-shortcuts">
              <button
                type="button"
                className="en-outline-button"
                onClick={() => {
                  setOpen(false);
                  setTimeout(
                    () =>
                      window.dispatchEvent(
                        new CustomEvent("edunexus:open-call-history", {
                          detail: thread,
                        }),
                      ),
                    0,
                  );
                }}
              >
                Call history
              </button>
              <button
                type="button"
                className="en-outline-button"
                onClick={() => {
                  setOpen(false);
                  setTimeout(
                    () =>
                      window.dispatchEvent(
                        new CustomEvent("edunexus:open-starred", {
                          detail: thread,
                        }),
                      ),
                    0,
                  );
                }}
              >
                Starred messages
              </button>
            </div>
          </details>}
          {query.isError ? (
            <p role="alert">{examError(query.error)}</p>
          ) : (
            <>
              <ChatThemePicker value={draftTheme} onChange={setDraftTheme} classTheme={query.data?.theme??"violet"} allowInherit={!!thread} disabled={busy||query.isPending||!!thread&&override.isPending}/>
              {override.isError&&<p role="alert" className="en-chat-error">{examError(override.error)}</p>}
              {query.data?.role === "teacher" && (
                <details className="en-message-permissions"><summary>Messaging permissions</summary>
                  {!peerId && (
                    <label className="en-permission-row">
                      <span>
                        <strong>Allow student messages</strong>
                        <small>Applies to all students in this class.</small>
                      </span>
                      <input
                        type="checkbox"
                        aria-label="Allow student messages"
                        checked={query.data.students_can_message}
                        disabled={busy}
                        onChange={(e) =>
                          void save(() =>
                            messaging.policy(classId, e.target.checked),
                          )
                        }
                      />
                    </label>
                  )}
                  {!query.data.students_can_message && (
                    <p className="en-chat-policy-note">
                      Student messages are paused for this class. Teachers can
                      still send messages.
                    </p>
                  )}
                  {!peerId && (
                    <label className="en-search-field">
                      <Search size={16} />
                      <input
                        aria-label="Search student permissions"
                        placeholder="Search student or roll"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </label>
                  )}
                  <div className="en-student-permissions">
                    {students.map((s) => (
                      <label className="en-permission-row" key={s.id}>
                        <span>
                          <strong>{s.name}</strong>
                          <small>{s.roll ? `Roll ${s.roll}` : "Student"}</small>
                        </span>
                        <input
                          type="checkbox"
                          aria-label={`Allow messages from ${s.name}`}
                          disabled={busy}
                          checked={s.can_message}
                          onChange={(e) =>
                            void save(() =>
                              messaging.studentPolicy(
                                classId,
                                s.id,
                                e.target.checked,
                              ),
                            )
                          }
                        />
                      </label>
                    ))}
                    {students.length === 0 && <p>No matching students.</p>}
                  </div>
                </details>
              )}
            </>
          )}
          {error && (
            <p role="alert" className="en-chat-error">
              {error}
            </p>
          )}
          <div className="en-theme-apply-bar"><button type="button" className="en-outline-button" disabled={busy} onClick={()=>setOpen(false)}>Cancel</button><button type="button" className="en-solid-button" disabled={busy||query.isPending||query.isError||!!thread&&(override.isPending||override.isError)||draftTheme===selected} onClick={async()=>{if(await save(()=>messaging.setTheme(classId,draftTheme,thread)))setOpen(false);}}>{busy?"Applying…":"Apply background"}</button></div>
        </DialogContent>
      </Dialog>
    </>
  );
}
