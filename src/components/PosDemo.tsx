"use client";

import { CheckCircleIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react/ssr";
import { useId, useRef, useState } from "react";
import {
  MAX_QUANTITY, cartTotals, clampDiscount, clampQuantity, formatTaka, lineTotal, type CartLine,
} from "@/lib/cart";
import styles from "./PosDemo.module.scss";

const sampleCart: CartLine[] = [
  { id: "shirt", name: "Linen shirt", detail: "Navy, M", price: 1690, quantity: 2, discount: 0 },
  { id: "trousers", name: "Pleated trousers", detail: "Stone, 32", price: 2150, quantity: 1, discount: 10 },
  { id: "panjabi", name: "Cotton panjabi", detail: "White, L", price: 2490, quantity: 1, discount: 0 },
];
const staff = ["Nusrat", "Tanvir", "Farhana"];

type Sale = { person: string; total: number };

/** A working checkout with sample data. Quantity and discount change in the row, and every sale needs a salesperson. */
export function PosDemo() {
  const id = useId();
  const [lines, setLines] = useState(sampleCart);
  const [person, setPerson] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [sale, setSale] = useState<Sale | null>(null);
  const firstPerson = useRef<HTMLInputElement>(null);
  const { subtotal, saved, total } = cartTotals(lines);

  const update = (lineId: string, change: Partial<CartLine>) =>
    setLines((current) => current.map((line) => (line.id === lineId ? { ...line, ...change } : line)));

  const complete = () => {
    if (!person) {
      setMissing(true);
      firstPerson.current?.focus();
      return;
    }
    setSale({ person, total });
  };

  const reset = () => {
    setLines(sampleCart);
    setPerson(null);
    setSale(null);
  };

  return (
    <div className={styles.frame}>
      <div className={styles.pos}>
        <fieldset className={styles.cart} disabled={sale !== null}>
          <legend className="sr-only">Cart. Change quantity and discount in each row.</legend>
          <div className={styles.head} aria-hidden="true">
            <span>Item</span><span>Quantity</span><span>Discount</span><span>Total</span>
          </div>
          {lines.map((line) => (
            <div className={styles.row} key={line.id}>
              <div>
                <b>{line.name}</b>
                <span className={styles.detail}>{line.detail}, {formatTaka(line.price)}</span>
              </div>
              <div className={styles.stepper}>
                <button type="button" aria-label={`One less ${line.name}`} disabled={line.quantity <= 1}
                  onClick={() => update(line.id, { quantity: clampQuantity(line.quantity - 1) })}><MinusIcon weight="bold" /></button>
                <output className={styles.num} aria-label={`${line.name} quantity`}>{line.quantity}</output>
                <button type="button" aria-label={`One more ${line.name}`} disabled={line.quantity >= MAX_QUANTITY}
                  onClick={() => update(line.id, { quantity: clampQuantity(line.quantity + 1) })}><PlusIcon weight="bold" /></button>
              </div>
              <label className={styles.discount}>
                <span className="sr-only">{line.name} discount, percent</span>
                <input className={styles.num} type="text" inputMode="numeric" value={line.discount}
                  onFocus={(event) => event.currentTarget.select()}
                  onChange={(event) => update(line.id, { discount: clampDiscount(Number(event.target.value.replace(/\D/g, ""))) })} />
                <span aria-hidden="true">%</span>
              </label>
              <span className={`${styles.num} ${styles.total}`} key={lineTotal(line)}>{formatTaka(lineTotal(line))}</span>
            </div>
          ))}
        </fieldset>

        <div className={styles.side}>
          {sale ? (
            <div className={styles.receipt} role="status">
              <CheckCircleIcon size={56} weight="fill" />
              <p><b>{sale.person} gets the credit.</b> A sale of {formatTaka(sale.total)} now counts towards their incentive.</p>
              <button type="button" className={styles.pay} onClick={reset}>Start a new sale</button>
            </div>
          ) : (
            <>
              <fieldset aria-describedby={missing ? `${id}-error` : undefined}>
                <legend>Who made this sale?</legend>
                <div className={styles.staff}>
                  {staff.map((name, index) => (
                    <label key={name}>
                      <input ref={index === 0 ? firstPerson : undefined} type="radio" name={`${id}-staff`} checked={person === name}
                        onChange={() => { setPerson(name); setMissing(false); }} />
                      <span>{name}</span>
                    </label>
                  ))}
                </div>
                <p className={styles.error} id={`${id}-error`} role="alert">
                  {missing && "Choose a salesperson, so the sale is credited."}
                </p>
              </fieldset>
              <dl className={`${styles.num} ${styles.sums}`}>
                <div><dt>Subtotal</dt><dd>{formatTaka(subtotal)}</dd></div>
                <div><dt>Discount</dt><dd>{formatTaka(saved)}</dd></div>
                <div><dt>To pay</dt><dd>{formatTaka(total)}</dd></div>
              </dl>
              <button type="button" className={styles.pay} onClick={complete}>Complete sale</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
