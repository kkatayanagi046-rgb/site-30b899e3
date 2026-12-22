export function renderCopy(text?:string) {
  return text?.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).map((token,i)=>{
    const link=token.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/|#|mailto:)[^)]*)\)$/);
    if(link)return <a key={i} href={link[2]}>{link[1]}</a>;
    return token.startsWith('**') ? <strong key={i}>{token.slice(2,-2)}</strong> : token;
  });
}
