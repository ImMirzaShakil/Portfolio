import { AboutForm } from "@/components/admin/AboutForm";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadAboutSectionsConfig } from "@/lib/about-sections";

export default async function AdminAboutPage() {
  const supabase = createAdminClient();

  const [
    { data: about },
    { data: featuredIn },
    { data: experiences },
    { data: writings },
    sectionsConfig,
  ] = await Promise.all([
    supabase.from("about_content").select("*").limit(1).maybeSingle(),
    supabase
      .from("featured_in")
      .select("*")
      .order("order_index", { ascending: true }),
    supabase
      .from("experiences")
      .select("*")
      .order("order_index", { ascending: true }),
    supabase
      .from("writings")
      .select("*")
      .order("order_index", { ascending: true }),
    loadAboutSectionsConfig(supabase),
  ]);

  return (
    <AboutForm
      about={about}
      featuredIn={featuredIn ?? []}
      experiences={experiences ?? []}
      writings={writings ?? []}
      sectionsConfig={sectionsConfig}
    />
  );
}
