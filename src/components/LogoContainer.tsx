import { Link } from "react-router-dom"

const LogoContainer = () => {
  return (
    <Link to={"/"} className="flex items-center gap-2 group">
        <div className="h-10 w-10 bg-primary/20 flex items-center justify-center rounded-md group-hover:bg-primary/30 transition-colors">
           {/* Placeholder for logo if image fails, or just a stylized letter */}
           <span className="font-bold text-primary text-xl">A</span>
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-lg tracking-tight leading-none">AION</span>
          <span className="text-[10px] text-muted-foreground tracking-widest uppercase">The Alchemy of Potential</span>
        </div>
    </Link>
  )
}

export default LogoContainer