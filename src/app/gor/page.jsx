import AtlasTrip from "@/components/AtlasTrip";
import TripFrame from "@/components/TripFrame";
import retro from "@data/gor-retro.json";
import gor from "@data/gor.json";
import { LIGHT_THEME, pageMeta } from "@/lib/meta";

export const viewport = { themeColor: LIGHT_THEME };

export const metadata = pageMeta({ title: "大洋路 3 天 2 晚", route: "gor", description: "大洋路参考路线：墨尔本机场取还车，Apollo Bay、Port Campbell 各住一晚，十二门徒看日落也看日出，每天的安排都附了经验。" });

export default function GorPage() {
  return (
    <TripFrame trip="gor" view="atlas" wide>
      <AtlasTrip original={gor} retro={retro} tripId="gor" />
    </TripFrame>
  );
}
