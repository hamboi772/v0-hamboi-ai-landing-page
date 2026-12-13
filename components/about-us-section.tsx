const HAIRLINE = "1px solid rgba(255,255,255,0.07)"
const MUTED = "#8B8B8B"
const WHITE = "#F5F5F5"
const TEAL = "#0CF2C8"

export function AboutUsSection() {
  return (
    <section
      style={{
        backgroundColor: "#06080F",
        borderTop: HAIRLINE,
        borderBottom: HAIRLINE,
        padding: "120px 24px",
      }}
    >
      <div
        style={{
          maxWidth: 760,
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        {/* Teal label */}
        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: TEAL,
            marginBottom: 32,
          }}
        >
          Built in Nigeria, for Africa
        </p>

        {/* Main heading */}
        <h2
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: "clamp(48px, 7vw, 80px)",
            fontWeight: 400,
            color: WHITE,
            lineHeight: 1.1,
            marginBottom: 32,
            letterSpacing: "-0.01em",
          }}
        >
          About Hamboi Mindcare
        </h2>

        {/* Body */}
        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 17,
            color: MUTED,
            lineHeight: 1.75,
            maxWidth: 620,
            margin: "0 auto 64px",
          }}
        >
          A free, private, and always available mental health companion built specifically for African teenagers. By one of their own.
        </p>


      </div>
    </section>
  )
}
