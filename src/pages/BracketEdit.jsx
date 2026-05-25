import { useParams } from "react-router-dom";
import BracketEditor from "@/components/bracket/BracketEditor";

export default function BracketEdit() {
  const { id } = useParams();
  return <BracketEditor bracketId={id === "new" ? null : id} />;
}
