import { Phone, MessageSquare, HelpCircle, Share2, AlertTriangle } from "lucide-react";
import GlassPanel from "@/components/GlassPanel";
import QuickTile from "@/components/QuickTile";
import { useToast } from "@/hooks/use-toast";

export default function SupportPage() {
  const { toast } = useToast();

  return (
    <div className="w-full max-w-md p-4 pb-24">
      <GlassPanel title="SUPPORT">
        <div className="grid grid-cols-3 gap-2 mb-2">
          <QuickTile
            icon={<Phone size={24} strokeWidth={1.5} />}
            label="CALL FRANKIE'S"
            sublabel="(516) 643-7037"
            onClick={() => window.open("tel:+15166437037")}
          />
          <QuickTile
            icon={<MessageSquare size={24} strokeWidth={1.5} />}
            label="CHAT"
            onClick={() =>
              toast({ title: "Coming Soon", description: "Chat support will be available soon." })
            }
          />
          <QuickTile
            icon={<HelpCircle size={24} strokeWidth={1.5} />}
            label="FAQ"
            onClick={() =>
              toast({ title: "Coming Soon", description: "FAQ section will be available soon." })
            }
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <QuickTile
            icon={<Share2 size={24} strokeWidth={1.5} />}
            label="SHARE TRACKING LINK"
            onClick={() =>
              toast({ title: "Share", description: "Go to Track page first to get your link." })
            }
          />
          <QuickTile
            icon={<AlertTriangle size={24} strokeWidth={1.5} />}
            label="REPORT AN ISSUE"
            badge={
              <span
                className="w-3 h-3 rounded-full inline-block"
                style={{ background: "#ef4444" }}
              />
            }
            onClick={() =>
              toast({ title: "Report", description: "Issue reporting will be available soon." })
            }
          />
        </div>
      </GlassPanel>
    </div>
  );
}
