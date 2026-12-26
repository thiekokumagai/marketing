import FacebookPixel from "@/components/FacebookPixel";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import LinksPage from "@/pages/LinksPage";

export default function App() {
  const { data, isLoading } = useStoreSettings();
  return (
    <>
      <FacebookPixel settings={data} />
      <LinksPage settings={data} isLoading={isLoading} />
    </>
  );
}
