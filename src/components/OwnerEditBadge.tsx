import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

/**
 * Owner-only inline edit trigger (hidden to public visitors).
 * Appears only when an authenticated session exists.
 */
export default function OwnerEditBadge({ section }: { section: string }) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(Boolean(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (active) setSignedIn(Boolean(session));
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!signedIn) return null;

  return (
    <Link
      to="/admin"
      title={`Manage ${section} in Admin`}
      className="hairline-pill inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-2 backdrop-blur hover:text-acid"
    >
      <Settings size={11} /> Edit {section}
    </Link>
  );
}
