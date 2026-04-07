import { useEffect, useState } from "react";
import "./ContactFab.css";

const HOTLINE_DISPLAY = "0796 223 387";
const HOTLINE_TEL = "0796223387";
const ZALO_LINK = "https://zalo.me/0796223387";
const MESSENGER_LINK = "https://m.me/";

function ContactFab() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="bb-contact" onMouseLeave={() => setOpen(false)}>
      <div className={`bb-contact__sheet ${open ? "bb-contact__sheet--open" : ""}`}>
        <a className="bb-contact__item" href={`tel:${HOTLINE_TEL}`} aria-label={`Gọi hotline ${HOTLINE_DISPLAY}`}>
          <span className="bb-contact__ico bb-contact__ico--phone" aria-hidden="true">☎</span>
          <span className="bb-contact__label">{HOTLINE_DISPLAY}</span>
        </a>
        <a className="bb-contact__item" href={ZALO_LINK} target="_blank" rel="noreferrer" aria-label="Chat Zalo">
          <span className="bb-contact__ico bb-contact__ico--zalo" aria-hidden="true">Z</span>
          <span className="bb-contact__label">Zalo</span>
        </a>
        <a className="bb-contact__item" href={MESSENGER_LINK} target="_blank" rel="noreferrer" aria-label="Chat Messenger">
          <span className="bb-contact__ico bb-contact__ico--msg" aria-hidden="true">✉</span>
          <span className="bb-contact__label">Messenger</span>
        </a>
      </div>

      <button
        type="button"
        className={`bb-contact__fab ${open ? "bb-contact__fab--open" : ""}`}
        aria-label={open ? "Đóng liên hệ" : "Mở liên hệ"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="bb-contact__fab-ico" aria-hidden="true">☎</span>
      </button>
    </div>
  );
}

export default ContactFab;

