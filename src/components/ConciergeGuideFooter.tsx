export function ConciergeGuideFooter() {
  const steps = [
    {
      index: '01.',
      title: 'Brief Barnaby',
      description:
        'Share their real hobbies, age, euro limit, and one of four holiday vibes—practical, funny, sentimental, or techy.',
    },
    {
      index: '02.',
      title: 'Stay Strictly Within Budget',
      description:
        'Every idea is curated around realistic European retail pricing in euros (€) and checked against your hard ceiling.',
    },
    {
      index: '03.',
      title: 'Wrap & Sign With Flair',
      description:
        'Copy or print your customized gift tag straight from the Gift Tray or fine-tune it inside the Tag Studio.',
    },
  ];

  return (
    <>
      <section id="concierge-notes" className="py-12 lg:py-16 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-8 space-y-1.5">
            <p className="text-xs font-medium text-[#123524]">
              Concierge Guide · How Kringle &amp; Co. Works
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Three steps from draw to under the tree
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.index} className="space-y-2 pt-4 border-t border-slate-200">
                <p className="font-mono-tabular text-xs font-semibold text-[#B91C1C]">
                  {step.index}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#0F172A]">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#F7F8FA] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>Kringle &amp; Co. · Secret Santa Gift Matchmaker</span>
          <span>All prices displayed in euros (€) · Shortlist saved locally</span>
        </div>
      </footer>
    </>
  );
}
