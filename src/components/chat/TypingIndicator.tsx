import { motion } from "framer-motion";

export function TypingIndicator({ accentColor }: { accentColor: string }) {
  return (
    <div className="flex items-center gap-3 px-2 py-1">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut",
            }}
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
        ))}
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
        Syncing Neural Data
      </span>
    </div>
  );
}


