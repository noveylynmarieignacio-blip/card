import React, { useRef, useState } from "react";

const cardsData = [
  {
    title: "Donate with ❤️",
    image: "https://i.giphy.com/lnfPlSN43yzFDQCVry.webp",
    desc: "buy me coffee ☕",
    badge: "Donate",
  },
  {
    title: "EPG",
    image:
      "https://res.cloudinary.com/dglljk9gs/image/upload/v1756176528/file_0000000095e861fa8e42c68a790bb0c3_jqgqjv.png",
    desc: "Electronic Program Guide",
    badge: "EPG",
  },
  {
    title: "MOVIES",
    image:
      "https://variety.com/wp-content/uploads/2019/02/netflix_newlogoanimation.gif",
    desc: "WATCH MOVIES ON THE GO!",
    badge: "⭐Featured",
  },
  {
    title: "Series",
    image:
      "https://variety.com/wp-content/uploads/2019/02/netflix_newlogoanimation.gif",
    desc: "Best TV Shows",
    badge: "Hot",
  },
];

const Card = ({ card, style, onPointerDown }) => (
  <div
    className="swipe-card"
    style={style}
    onPointerDown={onPointerDown}
    tabIndex={0}
  >
    <div className="swipe-media">
      <img src={card.image} alt={card.title} draggable={false} />
      {card.badge && <span className="swipe-badge">{card.badge}</span>}
    </div>
    <div className="swipe-meta">
      <div className="swipe-title">{card.title}</div>
      <div className="swipe-desc">{card.desc}</div>
    </div>
  </div>
);

export default function SwipableCardStack() {
  const [cards, setCards] = useState(cardsData);
  const [drag, setDrag] = useState({ x: 0, y: 0, isDragging: false });
  const draggingIdx = useRef(null);
  const lastMoveTime = useRef(0);

  const SWIPE_LIMIT = 120;

  function handlePointerDown(idx, e) {
    draggingIdx.current = idx;
    setDrag({
      x: e.clientX ?? e.touches?.[0]?.clientX ?? 0,
      y: e.clientY ?? e.touches?.[0]?.clientY ?? 0,
      dx: 0,
      dy: 0,
      isDragging: true,
    });
  }

  function handlePointerMove(e) {
    if (draggingIdx.current === null) return;
    lastMoveTime.current = Date.now();
    
    const currX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const currY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    setDrag((s) => ({
      ...s,
      dx: currX - s.x,
      dy: currY - s.y,
    }));
  }

  function handlePointerUp() {
    if (Math.abs(drag.dx) > SWIPE_LIMIT) {
      setTimeout(() => {
        setCards((old) => old.slice(1));
        setDrag({ x: 0, y: 0, dx: 0, dy: 0, isDragging: false });
        draggingIdx.current = null;
      }, 150);
    } else {
      setDrag({ x: 0, y: 0, dx: 0, dy: 0, isDragging: false });
      draggingIdx.current = null;
    }
  }

  React.useEffect(() => {
    if (!drag.isDragging) return;
    
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [drag.isDragging]);

  return (
    <div className="swipe-container">
      <div className="swipe-stack">
        {cards.slice(0, 3).map((card, idx) => {
          const isTop = idx === 0;
          const offset = isTop ? 0 : idx * 10;
          const scale = isTop ? 1 : 1 - idx * 0.06;
          
          const style = isTop
            ? {
                transform: `translate(${drag.dx || 0}px, ${
                  drag.dy || 0
                }px) rotate(${(drag.dx || 0) / 10}deg) scale(${scale})`,
                zIndex: 10 - idx,
                transition: drag.isDragging
                  ? "none"
                  : "all 0.3s cubic-bezier(.34,1.56,.64,1)",
                opacity: 1 - Math.abs(drag.dx) / 400,
              }
            : {
                transform: `translateY(${offset}px) scale(${scale})`,
                zIndex: 10 - idx,
              };

          return (
            <Card
              key={`${card.title}-${idx}`}
              card={card}
              style={style}
              onPointerDown={isTop ? (e) => handlePointerDown(idx, e) : undefined}
            />
          );
        })}
        
        {cards.length === 0 && (
          <div className="swipe-empty">
            <div>🎉</div>
            <p>No more cards!</p>
          </div>
        )}
      </div>

      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #0e0e0f; font-family: system-ui, -apple-system, sans-serif; }
        
        .swipe-container {
          width: 100vw;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #0e0e0f 0%, #1c1e22 100%);
          overflow: hidden;
        }

        .swipe-stack {
          position: relative;
          width: 360px;
          height: 480px;
          perspective: 1200px;
        }

        .swipe-card {
          position: absolute;
          width: 100%;
          height: 100%;
          left: 0;
          top: 0;
          background: #1c1e22;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          cursor: grab;
          user-select: none;
          will-change: transform;
          touch-action: none;
          outline: none;
        }

        .swipe-card:active {
          cursor: grabbing;
        }

        .swipe-card:focus-visible {
          outline: 3px solid #00aaff;
          outline-offset: 4px;
        }

        .swipe-media {
          position: relative;
          width: 100%;
          height: 65%;
          overflow: hidden;
          background: #16181c;
        }

        .swipe-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }

        .swipe-badge {
          position: absolute;
          bottom: 12px;
          right: 12px;
          background: #ff0033;
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(255, 0, 51, 0.4);
          animation: badgePulse 2s infinite;
          z-index: 2;
        }

        @keyframes badgePulse {
          0%, 100% { box-shadow: 0 4px 12px rgba(255, 0, 51, 0.4); }
          50% { box-shadow: 0 4px 20px rgba(255, 0, 51, 0.8); }
        }

        .swipe-meta {
          padding: 20px;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          background: linear-gradient(135deg, #1c1e22 0%, #242830 100%);
        }

        .swipe-title {
          font-size: 18px;
          font-weight: 700;
          color: #00d4ff;
          margin: 0 0 8px 0;
          letter-spacing: 0.5px;
        }

        .swipe-desc {
          font-size: 13px;
          color: #9da3ad;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .swipe-empty {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
          color: #5a6371;
          font-size: 14px;
        }

        .swipe-empty div {
          font-size: 64px;
          margin-bottom: 12px;
        }

        @media (max-width: 500px) {
          .swipe-stack {
            width: 90vw;
            max-width: 360px;
          }
        }
      `}</style>
    </div>
  );
}
