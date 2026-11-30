import { getFormats } from "@/lib/formats";
import { respond } from "@/lib/api";

export function GET() { return respond(getFormats); }
