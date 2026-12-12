import { PageIntro, FaqList } from "../../../components/site/sections";
export default function FaqPage() {
  return (
    <main id="main-content" className="container page-main">
      <div className="faq-section">
        <PageIntro label="A little more clarity" title="Common questions.">
          Find your way around the website and plan your next step.
        </PageIntro>
        <FaqList />
      </div>
    </main>
  );
}
