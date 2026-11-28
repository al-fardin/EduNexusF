export function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");
}

export function messageDayLabel(timestamp:string, now=new Date()) {
  const day=new Date(timestamp);
  if(day.toDateString()===now.toDateString())return "Today";
  const yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);
  if(day.toDateString()===yesterday.toDateString())return "Yesterday";
  return day.toLocaleDateString(undefined,{month:"short",day:"numeric",...(day.getFullYear()!==now.getFullYear()?{year:"numeric"}: {})});
}
