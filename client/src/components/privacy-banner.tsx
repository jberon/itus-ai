import { Shield } from "lucide-react";

interface PrivacyBannerProps {
  enabled: boolean;
}

export function PrivacyBanner({ enabled }: PrivacyBannerProps) {
  if (!enabled) return null;

  return (
    <div className="flex items-center gap-2 rounded-lg border border-chart-2/30 bg-chart-2/10 px-4 py-2 text-sm" data-testid="banner-privacy-mode">
      <Shield className="h-4 w-4 text-chart-2" />
      <span className="text-chart-2 font-medium">Privacy Mode Active</span>
      <span className="text-muted-foreground">— You are viewing aggregated data only</span>
    </div>
  );
}
