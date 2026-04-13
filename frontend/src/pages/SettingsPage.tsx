import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <PageHeader title="Settings" description="Manage your preferences" />

      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-foreground mb-4">Notifications</h2>
          <div className="space-y-4">
            {[
              { label: "Email notifications", desc: "Receive updates about new matches and applications" },
              { label: "Job alerts", desc: "Get notified when new jobs match your profile" },
              { label: "Application updates", desc: "Receive status updates on your applications" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">{item.label}</Label>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Switch defaultChecked />
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h2 className="text-base font-semibold text-foreground mb-4">Appearance</h2>
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Dark mode</Label>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h2 className="text-base font-semibold text-foreground mb-4">Account</h2>
          <Button variant="outline" className="gap-2 text-destructive hover:bg-destructive/10" onClick={handleLogout}>
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
