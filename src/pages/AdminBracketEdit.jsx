import { useParams } from "react-router-dom";
import BracketEditor from "@/components/bracket/BracketEditor";

export default function AdminBracketEdit() {
  const { id } = useParams();
  return <BracketEditor bracketId={id} isAdmin backTo="/admin" />;
}
