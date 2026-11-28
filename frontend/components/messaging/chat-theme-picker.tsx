"use client";
import {useState} from "react";
import {Check, Search} from "lucide-react";
import {chatThemes, chatThemeStyle, themeById, type ChatTheme} from "@/lib/chat-themes";
import {ChatWallpaper} from "./chat-wallpaper";

export function ChatThemePicker({value,onChange,classTheme,allowInherit=false,disabled=false}:{
  value:ChatTheme|"";onChange:(theme:ChatTheme|"")=>void;classTheme:ChatTheme;allowInherit?:boolean;disabled?:boolean;
}){
  const [category,setCategory]=useState("All");
  const [search,setSearch]=useState("");
  const effective=value||classTheme;
  const order={Scenes:0,Doodles:1,Classic:2};
  const visible=chatThemes.filter(theme=>(category==="All"||theme.category===category)&&theme.label.toLowerCase().includes(search.trim().toLowerCase())).sort((a,b)=>order[a.category]-order[b.category]);
  return <div className="en-theme-picker">
    <div className="en-theme-preview" data-chat-theme={effective} style={chatThemeStyle(effective)} aria-label={`Background preview: ${themeById(effective).label}`}>
      <ChatWallpaper theme={effective}/>
      <span className="en-theme-preview-tag">{themeById(effective).label}</span>
      <div className="en-theme-preview-messages" aria-hidden="true"><span>See you in class.</span><span>See you there ✨</span></div>
    </div>
    <div className="en-theme-picker-toolbar"><h3>Backgrounds <span>{chatThemes.length}</span></h3><label className="en-theme-search"><Search size={15}/><input aria-label="Search backgrounds" placeholder="Find a background" value={search} onChange={event=>setSearch(event.target.value)}/></label></div>
    <div className="en-theme-filters" role="group" aria-label="Background categories">{["All","Scenes","Doodles","Classic"].map(item=><button type="button" key={item} aria-pressed={category===item} onClick={()=>setCategory(item)}>{item}</button>)}</div>
    <div className="en-wallpaper-gallery" role="group" aria-label="Choose a background">
      {visible.map(theme=><button type="button" className="en-wallpaper-choice" key={theme.id} aria-label={theme.label} aria-pressed={value===theme.id} disabled={disabled} onClick={()=>onChange(theme.id)}>
        <span className="en-wallpaper-thumb" data-chat-theme={theme.id} style={chatThemeStyle(theme.id)}><ChatWallpaper theme={theme.id}/>{value===theme.id&&<span className="en-wallpaper-check"><Check size={15}/></span>}</span>
        <span className="en-wallpaper-name">{theme.label}</span>
      </button>)}
    </div>
    {visible.length===0&&<p className="en-theme-no-results">No matching backgrounds.</p>}
    {allowInherit&&<button type="button" className="en-theme-inherit" disabled={disabled} aria-pressed={value===""} onClick={()=>onChange("")}><span className="en-theme-inherit-dot" style={{background:themeById(classTheme).accent}}/>{value===""?"Using class background":"Use class background"}{value===""&&<Check size={15}/>}</button>}
  </div>;
}
