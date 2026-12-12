import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  {
    question: "Can I try Hamboi without an account?",
    answer:
      "You can explore the public pages and resources without signing in. Sign in when you want to use features that save your chats, moods, or journal entries.",
  },
  {
    question: "How does the chat work?",
    answer:
      "The chat responds to what you choose to share and can offer a place to reflect or explore a next step. It is not a therapist, medical provider, or emergency service.",
  },
  {
    question: "Is Hamboi a replacement for therapy?",
    answer:
      "No. Hamboi is a support tool, not a replacement for professional care. If something feels serious or keeps affecting your life, consider talking with a trusted adult or qualified professional.",
  },
  {
    question: "What if I need urgent help?",
    answer:
      "If you or someone else may be in immediate danger, call 112 or 767 in Lagos. You can also browse the support contacts listed on the Resources page.",
  },
  {
    question: "What happens to the things I save?",
    answer:
      "Saved chats and journal entries are tied to the account you use to sign in. Read the Privacy Policy for details about account information, data handling, and requests.",
  },
  {
    question: "Can a parent see my conversations?",
    answer:
      "For details about who can access account information and saved content, read the Privacy Policy. Share only what you feel comfortable saving in an online account.",
  },
]

export function FAQSection() {
  return (
    <section id="faq" className="hm-section hm-faq-section">
      <div className="hm-container hm-faq-container">
        <div className="hm-section-head">
          <p className="hm-kicker"><span className="hm-rule" aria-hidden="true" />Questions, answered</p>
          <div className="hm-section-copy">
            <h2 className="hm-section-title">Before you begin</h2>
            <p className="hm-section-description">A few practical details about using Hamboi Mindcare.</p>
          </div>
        </div>

        <Accordion type="single" collapsible className="hm-faq-list">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={"item-" + index} className="hm-faq-item">
              <AccordionTrigger className="hm-faq-trigger">{faq.question}</AccordionTrigger>
              <AccordionContent className="hm-faq-answer">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
