import { useState } from "react";
import { useCameraDevices } from "@/hooks/useCameraDevices";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Smartphone, Tablet, Trash2, MapPin, Clock, Loader2, CheckCircle, XCircle, Camera,
} from "lucide-react";
import HikConnectScreenshotAnalyzer from "./HikConnectScreenshotAnalyzer";

interface Props {
  shopId: string;
}

const deviceTypeIcons: Record<string, typeof Smartphone> = {
  iphone: Smartphone,
  android: Smartphone,
  ipad: Tablet,
  tablet: Tablet,
};

const CameraDeviceManager = ({ shopId }: Props) => {
  const { toast } = useToast();
  const { devices, isLoading, addDevice, deleteDevice, updateDevice } = useCameraDevices(shopId);
  const [showForm, setShowForm] = useState(false);
  const [showHikConnect, setShowHikConnect] = useState(false);
  const [form, setForm] = useState({
    device_name: "",
    device_type: "",
    location_note: "",
    capture_interval_sec: "",
  });

  const handleAdd = async () => {
    if (!shopId || shopId.trim() === "") {
      toast({ title: "No shop is selected", description: "Please select a shop before adding a camera.", variant: "destructive" });
      return;
    }
    if (!form.device_name.trim()) {
      toast({ title: "Device name is required", variant: "destructive" });
      return;
    }
    const payload = {
      shop_id: shopId,
      device_name: form.device_name.trim(),
      device_type: form.device_type || undefined,
      location_note: form.location_note || undefined,
      capture_interval_sec: form.capture_interval_sec ? parseInt(form.capture_interval_sec) : undefined,
    };
    console.log("[camera-device] Creating device, payload:", payload);
    try {
      await addDevice.mutateAsync(payload);
      toast({ title: "Device added" });
      setForm({ device_name: "", device_type: "", location_note: "", capture_interval_sec: "" });
      setShowForm(false);
    } catch (err: any) {
      toast({ title: "Failed to add device", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete device "${name}"? All its captures will also be deleted.`)) return;
    try {
      await deleteDevice.mutateAsync(id);
      toast({ title: "Device deleted" });
    } catch (err: any) {
      toast({ title: "Failed to delete", description: err.message, variant: "destructive" });
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await updateDevice.mutateAsync({ id, is_active: !current });
    } catch (err: any) {
      toast({ title: "Failed to update", description: err.message, variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const noShop = !shopId || shopId.trim() === "";

  return (
    <div className="space-y-4">
      {noShop && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 flex items-center gap-2">
          <span className="text-yellow-600 text-sm font-bold">⚠️ No shop is selected. Please select a shop first to manage camera devices.</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black text-foreground">Camera Devices</h2>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setShowHikConnect(true)} className="gap-1.5" disabled={noShop}>
            <Camera className="w-3.5 h-3.5" /> Hik-Connect Screenshot
          </Button>
          <Button size="sm" onClick={() => setShowForm(!showForm)} className="gap-1.5" disabled={noShop}>
            <Plus className="w-3.5 h-3.5" /> Add Device
          </Button>
        </div>
      </div>

      {showHikConnect && (
        <HikConnectScreenshotAnalyzer shopId={shopId} onClose={() => setShowHikConnect(false)} />
      )}

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-4 space-y-3">
          <div>
            <label className="text-xs font-bold text-muted-foreground">Device Name *</label>
            <input
              value={form.device_name}
              onChange={(e) => setForm(f => ({ ...f, device_name: e.target.value }))}
              placeholder="e.g. goroichi-iphone"
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted-foreground">Device Type</label>
              <select
                value={form.device_type}
                onChange={(e) => setForm(f => ({ ...f, device_type: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-border bg-background text-sm outline-none"
              >
                <option value="">Select...</option>
                <option value="iphone">iPhone</option>
                <option value="android">Android</option>
                <option value="ipad">iPad</option>
                <option value="tablet">Tablet</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground">Interval (sec)</label>
              <input
                type="number"
                value={form.capture_interval_sec}
                onChange={(e) => setForm(f => ({ ...f, capture_interval_sec: e.target.value }))}
                placeholder="600"
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-border bg-background text-sm outline-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground">Location Note</label>
            <input
              value={form.location_note}
              onChange={(e) => setForm(f => ({ ...f, location_note: e.target.value }))}
              placeholder="e.g. front entrance, counter"
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-border bg-background text-sm outline-none"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleAdd} disabled={addDevice.isPending} className="gap-1.5">
              {addDevice.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Create
            </Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {devices.length === 0 && !showForm && (
        <div className="bg-card rounded-xl border border-dashed border-border p-8 text-center">
          <Smartphone className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-bold text-muted-foreground">No camera devices yet</p>
          <p className="text-xs text-muted-foreground mt-1">Add a device to start capturing</p>
        </div>
      )}

      <div className="space-y-2">
        {devices.map((d) => {
          const Icon = deviceTypeIcons[d.device_type || ""] || Smartphone;
          return (
            <div
              key={d.id}
              className={`bg-card rounded-xl border p-4 flex items-center gap-3 transition-all ${
                d.is_active ? "border-border" : "border-border/50 opacity-60"
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                d.is_active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-foreground truncate">{d.device_name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  {d.device_type && (
                    <span className="text-[10px] text-muted-foreground capitalize">{d.device_type}</span>
                  )}
                  {d.location_note && (
                    <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                      <MapPin className="w-2.5 h-2.5" /> {d.location_note}
                    </span>
                  )}
                  {d.last_seen_at && (
                    <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" /> {new Date(d.last_seen_at).toLocaleString("ja-JP")}
                    </span>
                  )}
                  {(d as any).platform_label && (
                    <span className="text-[10px] text-muted-foreground">{(d as any).platform_label}</span>
                  )}
                </div>
              </div>
              {(d as any).installation_id && (
                <span className="px-2 py-1 rounded-lg bg-green-50 border border-green-200 text-[10px] font-bold text-green-700 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Bound
                </span>
              )}
              <div className="flex items-center gap-1.5">
                {(d as any).installation_id && (
                  <button
                    onClick={async () => {
                      if (!confirm(`Clear device binding for "${d.device_name}"? The physical device will need to re-register.`)) return;
                      try {
                        await updateDevice.mutateAsync({ id: d.id, installation_id: null, user_agent: null, platform_label: null, last_known_media_device_id: null } as any);
                        toast({ title: "Binding cleared", description: `${d.device_name} can now be re-registered.` });
                      } catch (err: any) {
                        toast({ title: "Failed to clear binding", description: err.message, variant: "destructive" });
                      }
                    }}
                    className="p-2 rounded-lg hover:bg-yellow-50 transition-colors"
                    title="Clear device binding"
                  >
                    <XCircle className="w-4 h-4 text-yellow-500" />
                  </button>
                )}
                <button
                  onClick={() => toggleActive(d.id, d.is_active)}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                  title={d.is_active ? "Deactivate" : "Activate"}
                >
                  {d.is_active ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                <button
                  onClick={() => handleDelete(d.id, d.device_name)}
                  className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CameraDeviceManager;
