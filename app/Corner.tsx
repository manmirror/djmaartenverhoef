// De Nightshift-hoek uit het brandbook: een balk van 3 bij 1 met een blok van
// 1 bij 1 eronder aan de rechterkant (verhouding lengte : dikte = 3 : 1).
// "top" is helemaal raspberry, "bottom" heeft het amber blokje, net als in
// het logo. Puur decoratief, dus verborgen voor schermlezers.

type Props = {
  variant?: "top" | "bottom";
  /** Spiegelen, zodat de hoek naar links wijst. */
  flip?: boolean;
  className?: string;
};

export default function Corner({ variant = "top", flip = false, className }: Props) {
  return (
    <svg
      className={`mf-corner${className ? ` ${className}` : ""}`}
      viewBox="0 0 3 2"
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <rect x="0" y="0" width="3" height="1" fill="#BB234D" />
      <rect x="2" y="1" width="1" height="1" fill={variant === "bottom" ? "#F6A34B" : "#BB234D"} />
    </svg>
  );
}
