import Image from "next/image";

const boardMembers = [
  {
    name: "Eyad Samir Ramadan",
    position: "President",
    image: "/board/eyad.jpeg",
  },
  {
    name: "Aisha Abdelrahman",
    position: "President",
    image: "/board/aisha.jpeg",
  },
  {
    name: "Ahmed Mohamed Elessawy",
    position: "Vice President",
    image: "/board/ahmed.jpeg",
  },
  {
    name: "Malak Amr Mahfouz",
    position: "Vice President",
    image: "/board/malak.jpeg",
  },
  {
    name: "Mahmoud Mohamed Amr",
    position: "Web Developer",
    image: "/board/mahmoud.jpeg",
  },
  {
    name: "Sama Ahmed Eldardiry",
    position: "Web Developer",
    image: "/board/sama.jpeg",
  },
];

export function MeetOurBoard() {
  return (
    <section
      id="board"
      aria-labelledby="board-title"
      className="border-t border-borderSubtle bg-paper px-5 py-24 text-ink sm:px-8 md:py-28"
    >
      <div className="mx-auto max-w-page">
        <div className="mb-14 flex flex-col items-start justify-between gap-4 border-b border-borderSubtle pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-brand">
              The People Behind Nutshell
            </p>
            <h2
              id="board-title"
              className="mt-2 font-serif text-headline font-semibold tracking-tight text-ink"
            >
              Meet our <span className="italic font-normal text-brand">board.</span>
            </h2>
          </div>
          <p className="max-w-md text-caption leading-relaxed text-inkMuted">
            Built by Egyptian STEM students dedicated to making every learning objective clear,
            visual, and exam-ready.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:gap-7 md:grid-cols-3">
          {boardMembers.map((member) => (
            <article
              key={member.name}
              data-reveal
              className="group overflow-hidden rounded-2xl border border-borderSubtle bg-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-card"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-blush">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>

              <div className="border-t border-borderSubtle p-4 sm:p-5">
                <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-brand">
                  {member.position}
                </p>
                <h3 className="mt-1 font-serif text-base font-semibold text-ink sm:text-lg">
                  {member.name}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
