import { Property } from "../data/mockData";
import AerialCommunityViewer from "./AerialCommunityViewer";

interface Property3DViewProps {
  property: Property;
  compact?: boolean;
  onSelect?: (property: Property) => void;
  onExit?: () => void;
}

/** House & Lot viewer backed by the shared subdivision, lot, blueprint and tour data. */
export default function Property3DView(props: Property3DViewProps) {
  return <AerialCommunityViewer {...props} />;
}
