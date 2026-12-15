import PlanDocument from "@/components/PlanDocument";
import TripFrame from "@/components/TripFrame";
import places from "@data/places.json";
import { EMPTY_PLAN } from "@/lib/routes";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "存成 PDF", description: "这台设备上排好的方案：行程、预算、清单和应急电话排成一份，存成 PDF。", personal: true });

export default function MinePdfPage() {
  return (
    <TripFrame trip="mine" view="pdf">
      <PlanDocument original={EMPTY_PLAN} library={places} />
    </TripFrame>
  );
}
