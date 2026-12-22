import type { Metadata } from "next";
import LaunchLanding from "../launch-landing";

const title = "Vognary - Commitment Control for India-first AI companies";
const description = "Review a proposed spend, record a human decision and compare later evidence with the approved cap.";

export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: "/control" },
  openGraph: { title, description, url: "/control" },
  twitter: { title, description },
};

export default LaunchLanding;
