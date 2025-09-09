import { mainMetadata } from "@/components/Metadata";
import FileUpload from "./components/Client";

export async function generateMetadata() {
  return {
    ...mainMetadata,
    title: "File Upload - Phas Stats",
    description:
      "Upload your Phasmophobia save file to track and analyze your gameplay statistics and achievements.",
    alternates: {
      canonical: "/file-upload",
    },
  };
}

export default function FileUploadPage() {
  return <FileUpload />;
}
