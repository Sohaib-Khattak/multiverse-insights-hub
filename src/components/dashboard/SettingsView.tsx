import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Save, TestTube, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const SettingsView = () => {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [googleSheetId, setGoogleSheetId] = useState("13NtfvTbaoo2h8VYTFvVdE_a82M1jLwbVyoiUVP1qX70");
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [settingsId, setSettingsId] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please log in to manage settings");
        return;
      }

      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setSettingsId(data.id);
        setWebhookUrl(data.webhook_url || "");
        setGoogleSheetId(data.google_sheet_id || "13NtfvTbaoo2h8VYTFvVdE_a82M1jLwbVyoiUVP1qX70");
        setAutoSyncEnabled(data.auto_sync_enabled || false);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please log in to save settings");
        return;
      }

      // Validate webhook URL if provided
      const raw = webhookUrl.trim();
      if (raw) {
        try {
          const u = new URL(encodeURI(raw));
          if (!/^https?:$/.test(u.protocol)) {
            toast.error("Webhook must start with http or https");
            return;
          }
          if (["localhost", "127.0.0.1"].includes(u.hostname)) {
            toast.error("Localhost URLs are unreachable. Use a public URL (e.g., ngrok/Zapier/n8n Cloud)");
            return;
          }
        } catch {
          toast.error("Invalid webhook URL format");
          return;
        }
      }

      // Normalize Google Sheet input (accept full URL or ID)
      const rawSheet = googleSheetId.trim();
      let sheetId = rawSheet;
      if (rawSheet.includes('/spreadsheets/d/')) {
        const tail = rawSheet.split('/spreadsheets/d/').pop() || '';
        sheetId = (tail.split('/')[0] || '').split('http')[0];
      }
      sheetId = sheetId.replace(/[^a-zA-Z0-9-_]/g, '');
      if (!sheetId) {
        toast.error('Invalid Google Sheet link or ID');
        setLoading(false);
        return;
      }

      const settings = {
        user_id: user.id,
        webhook_url: raw || null,
        google_sheet_id: sheetId,
        auto_sync_enabled: autoSyncEnabled,
      };

      if (settingsId) {
        const { error } = await supabase
          .from('settings')
          .update(settings)
          .eq('id', settingsId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('settings')
          .insert([settings])
          .select()
          .single();

        if (error) throw error;
        setSettingsId(data.id);
      }

      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const testWebhook = async () => {
    const raw = webhookUrl.trim();
    if (!raw) {
      toast.error("Please enter a webhook URL first");
      return;
    }

    // Basic client-side validation to prevent common issues
    try {
      const u = new URL(encodeURI(raw));
      if (!/^https?:$/.test(u.protocol)) {
        toast.error("Webhook must start with http or https");
        return;
      }
      if (["localhost", "127.0.0.1"].includes(u.hostname)) {
        toast.error("Localhost URLs are unreachable. Use a public URL (e.g., ngrok/Zapier/n8n Cloud)");
        return;
      }
    } catch {
      toast.error("Invalid webhook URL format");
      return;
    }

    try {
      setTesting(true);
      const { data, error } = await supabase.functions.invoke('webhook-integration', {
        body: {
          action: 'send_to_webhook',
          webhookUrl: encodeURI(raw),
          data: {
            test: true,
            message: "This is a test notification from your dashboard",
            timestamp: new Date().toISOString()
          }
        }
      });

      if (error) throw error;

      toast.success("Test notification sent successfully!");
    } catch (error: any) {
      console.error('Error testing webhook:', error);
      toast.error(`Webhook test failed: ${error.message}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4">Integration Settings</h3>
        
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Configure your webhook URL to receive real-time notifications when data changes. 
            For local development, use ngrok or similar tools to create a public URL.
          </AlertDescription>
        </Alert>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="webhookUrl">Webhook URL (N8N, Zapier, etc.)</Label>
            <div className="flex gap-2">
              <Input
                id="webhookUrl"
                type="url"
                placeholder="https://your-webhook-url.com/endpoint"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                disabled={loading}
              />
              <Button
                variant="outline"
                onClick={testWebhook}
                disabled={testing || !webhookUrl.trim()}
              >
                {testing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <TestTube className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              This webhook will be notified automatically when employees are added, updated, or deleted
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="googleSheetId">Google Sheet ID or URL</Label>
            <Input
              id="googleSheetId"
              type="text"
              placeholder="Paste your Google Sheets URL or ID"
              value={googleSheetId}
              onChange={(e) => setGoogleSheetId(e.target.value)}
              disabled={loading}
            />
            <p className="text-sm text-muted-foreground">
              Extract the ID from your Google Sheet URL: docs.google.com/spreadsheets/d/[THIS_IS_THE_ID]/edit
            </p>
            <Alert className="mt-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                <strong>Required:</strong> In Google Sheets, click <strong>Share</strong> → Change to <strong>"Anyone with the link"</strong> → <strong>Viewer</strong>
              </AlertDescription>
            </Alert>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="autoSync">Auto-sync with Google Sheets</Label>
              <p className="text-sm text-muted-foreground">
                Automatically sync data from Google Sheets on dashboard load
              </p>
            </div>
            <Switch
              id="autoSync"
              checked={autoSyncEnabled}
              onCheckedChange={setAutoSyncEnabled}
              disabled={loading}
            />
          </div>

          <Button onClick={saveSettings} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4">How Google Sheets Sync Works</h3>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p><strong>Important:</strong> The sync is <strong>one-way</strong> from Google Sheets to your dashboard.</p>
          <p><strong>1.</strong> Make your Google Sheet public (File → Share → Anyone with the link can view)</p>
          <p><strong>2.</strong> Copy the Sheet ID from the URL: <code className="text-xs">docs.google.com/spreadsheets/d/[THIS_IS_THE_ID]/edit</code></p>
          <p><strong>3.</strong> Paste it above and save settings</p>
          <p><strong>4.</strong> Click "Sync with Google Sheets" button in the Employees tab</p>
          <p><strong>5.</strong> Your sheet data will be imported and replace existing employee data</p>
          <div className="mt-4 p-3 bg-muted rounded-md">
            <p className="font-semibold text-foreground mb-2">After syncing:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Use the dashboard to add, update, or delete employees</li>
              <li>Changes in the dashboard do NOT sync back to Google Sheets</li>
              <li>Webhooks will notify N8N/external systems of any changes</li>
              <li>Re-syncing from Google Sheets will overwrite dashboard data</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4">How to set up N8N Webhook</h3>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p><strong>1.</strong> In N8N, create a new workflow with a Webhook node</p>
          <p><strong>2.</strong> Copy the webhook URL from the node</p>
          <p><strong>3.</strong> If running locally, use ngrok to create a public URL:</p>
          <code className="block bg-muted p-2 rounded">ngrok http 5678</code>
          <p><strong>4.</strong> Paste the public URL above and click Test</p>
          <p><strong>5.</strong> Save settings and start adding/updating employees</p>
        </div>
      </Card>
    </div>
  );
};

export default SettingsView;
