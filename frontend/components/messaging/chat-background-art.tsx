"use client";
import { useId } from "react";
import { themeById, type ChatTheme, type WallpaperPattern } from "@/lib/chat-themes";

function Doodle({kind,index}:{kind:WallpaperPattern;index:number}) {
  if(kind==="night-doodles") return <Doodle kind={(["study","orbits","coffee","music","planes","cats"] as const)[index%6]} index={index}/>;
  switch(kind){
    case "speech": return <><path d="M4 8Q4 2 16 2T28 11Q28 20 16 20L8 25L9 19Q4 17 4 8Z"/><circle cx="12" cy="11" r="1"/><circle cx="20" cy="11" r="1"/></>;
    case "study": return index%3===0?<><path d="M2 5Q9 1 16 5Q23 1 30 5V25Q23 21 16 25Q9 21 2 25ZM16 5V25M6 10L12 11M20 10L26 9M6 15L12 16M20 15L26 14"/></>:index%3===1?<><path d="M10 2H22M12 2V11L4 26Q16 31 28 26L20 11V2M9 19H23"/><circle cx="14" cy="23" r="1.5"/></>:<><path d="M8 13C1 3 25-3 26 10Q26 17 21 20V25H12V20ZM13 29H20M14 13L18 20L21 12"/></>;
    case "neon": return index%3===0?<><path d="M3 10Q16-2 29 10M7 15Q16 7 25 15M12 20Q16 16 20 20"/><circle cx="16" cy="26" r="1.7"/></>:index%3===1?<><rect x="6" y="13" width="21" height="17" rx="5"/><path d="M10 13V8Q16-2 23 8V13M16 20V25"/></>:<><path d="M3 5L16 1L29 5V17Q27 27 16 31Q5 27 3 17ZM10 15L15 20L23 11"/></>;
    case "hearts": return <><path d="M16 28C-6 14 3-3 16 7C29-3 38 14 16 28Z"/><path d="M6 13Q4 9 9 8M23 21L26 17"/></>;
    case "coffee": return index%2===0?<><path d="M4 10H24V23Q14 31 4 23ZM24 12Q36 11 30 22H24M2 30H28M9 5Q5 2 9-2M18 5Q14 2 18-2"/></>:<><ellipse cx="16" cy="15" rx="10" ry="16" transform="rotate(35 16 15)"/><path d="M22 2Q8 16 11 29"/></>;
    case "planes": return <><path d="M1 11L31 1L21 30L14 18ZM14 18L31 1M8 21L3 26M12 28L8 32"/></>;
    case "music": return index%2===0?<><path d="M11 24V5L29 1V20M11 10L29 6"/><ellipse cx="6" cy="25" rx="5" ry="4"/><ellipse cx="24" cy="21" rx="5" ry="4"/></>:<><circle cx="16" cy="16" r="15"/><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="1"/><path d="M5 13Q7 5 14 5M27 19Q25 27 18 27"/></>;
    case "cats": return <><path d="M4 12L3 1L13 7Q18 5 22 7L31 1L29 15Q36 33 17 33Q-1 33 4 12Z"/><path d="M10 18H12M23 18H25M16 23L18 25L20 23M5 23L0 21M5 27H0M29 23L34 21M29 27H34"/></>;
    case "citrus": return <><circle cx="17" cy="18" r="14"/><circle cx="17" cy="18" r="10"/><path d="M17 8V28M7 18H27M10 11L24 25M24 11L10 25M17 3Q20-7 29-3Q26 4 17 3Z"/></>;
    case "city": return <><path d="M2 31V12H13V31M13 31V3H27V31M0 31H32M6 17H9M6 23H9M18 9H22M18 16H22M18 23H22M27 31V19H32"/></>;
    case "sketch": return index%2===0?<><path d="M3 5H29V29H3ZM3 13H29M3 21H29M12 5V29M21 5V29M8 1L5 33M1 10L33 7"/></>:<><path d="M3 28L7 19L25 1L32 8L14 26ZM7 19L14 26M22 4L29 11M3 28L14 26"/></>;
    case "orbits": return <><circle cx="17" cy="17" r="11"/><ellipse cx="17" cy="17" rx="23" ry="6" transform="rotate(-32 17 17)"/><path d="M8 11Q11 7 15 7M26 27L29 30"/></>;
    case "clouds": return <><path d="M4 27C-7 18 4 7 12 12C10-1 31-5 32 11C46 6 49 28 36 28Z"/><path d="M10 34H29M18 40H35"/></>;
    case "waves": return index%2===0?<><path d="M-3 12Q5 3 13 12T29 12T45 12M-3 22Q5 13 13 22T29 22T45 22M-3 32Q5 23 13 32T29 32T45 32"/></>:<><path d="M3 29C-4 9 3-6 12 25C6-10 18-10 19 25C23-8 36 0 25 28ZM3 29Q17 38 25 28"/></>;
    case "flowers": return <><path d="M16 9C3-8-5 13 9 16C-8 28 13 37 16 23C28 40 37 19 23 16C40 4 19-5 16 9Z"/><circle cx="16" cy="16" r="5"/></>;
    case "leaves": return <><path d="M4 35L28 0M15 19C-9 16 1 0 15 19C40 14 33-1 15 19ZM8 28C-9 25-4 12 8 28C30 26 26 10 8 28Z"/></>;
  }
}

export function ChatWallpaper({theme}:{theme:ChatTheme}) {
  const id=useId().replaceAll(":","");
  const selected=themeById(theme);
  if(selected.image) return <div aria-hidden="true" className="en-chat-wallpaper en-chat-photo" style={{backgroundImage:`url("${selected.image}")`}}/>;
  const kind=selected.pattern??"study";
  return <svg className={`en-chat-wallpaper en-chat-doodle en-pattern-${kind}`} viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><pattern id={`${id}-art`} width="180" height="195" patternUnits="userSpaceOnUse">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3">
        {[[16,14,-18],[104,7,18],[61,73,8],[142,93,-20],[5,131,15],[89,156,-12]].map(([x,y,angle],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${angle} 16 16)`} stroke={i%2?selected.companion:selected.accent}><Doodle kind={kind} index={i}/></g>)}
        <g stroke={selected.companion}><path d="M75 23V31M71 27H79M161 61V69M157 65H165M41 111V119M37 115H45M159 178V186M155 182H163"/><circle cx="98" cy="120" r="2"/><circle cx="26" cy="73" r="2"/></g>
      </g>
    </pattern></defs>
    <rect width="600" height="800" fill={`url(#${id}-art)`} className="en-wallpaper-ink"/>
  </svg>;
}
