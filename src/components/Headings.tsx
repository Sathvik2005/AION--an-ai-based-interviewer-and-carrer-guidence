import { cn } from "@/lib/utils";

interface HeadingsProps {
    title: string;
    description ?: string;
    isSubHeading ?: boolean;
}

export const Headings = ({
    title,
    description,
    isSubHeading = false
} : HeadingsProps) => {
  return (
    <div>
        <h2 className={cn("text-2xl md:text-3xl text-foreground font-bold tracking-tight",
            isSubHeading && "text-lg md:text-xl"
        )}>
            {title}
        </h2>
        {description && (
            <p className="text-sm text-muted-foreground mt-1">
                {description}
            </p>
        )}
    </div>
  )
}
