import TripFrame from "@/components/TripFrame";
import TripPlan from "@/components/TripPlan";
import gor from "@data/gor.json";
import { LIGHT_THEME, pageMeta } from "@/lib/meta";
import places from "@data/places.json";
import { sosFor } from "@/lib/sos";

export const viewport = { themeColor: LIGHT_THEME };

export const metadata = pageMeta({ title: "大洋路 3 天 2 晚 · 改行程", route: "gor", description: "大洋路参考路线的可改版本：改每天的安排、加减天数，改动只存在这台设备上。" });

export default function GorDaysPage() {
  return (
    <TripFrame trip="gor" view="schedule">
      <TripPlan
        tripId="gor"
        original={gor}
        sos={sosFor(places, ["au"])}
        intro="这 3 天每天去哪、怎么走。点“开始改”就能改，改过的样子也会显示在“行程”页。"
      />
    </TripFrame>
  );
}
