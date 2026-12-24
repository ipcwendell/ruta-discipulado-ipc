import { Fragment } from "react";
import type { CourseLesson } from "@/config/courses";
import { lessonReadings } from "@/config/lessonReadings";

export function ScripturePassages({ passage }: { passage: CourseLesson["passage"] }) {
  return (
    <div className="bible-passages">
      <p className="reading-invitation">{passage.invitation}</p>
      {passage.readings.map(reference => (
        <section key={reference} className="bible-passage">
          <h3>{reference.replaceAll("-", "–")}</h3>
          {lessonReadings[reference].map(paragraph => {
            const verses = Object.entries(paragraph);
            return (
              <p key={verses[0][0]}>
                {verses.map(([number, text], index) => (
                  <Fragment key={number}>
                    {index > 0 && " "}<sup>{number}</sup>{text}
                  </Fragment>
                ))}
              </p>
            );
          })}
        </section>
      ))}
      <section className="reading-reflection">
        <h3>Para reflexionar</h3>
        <p>{passage.reflection}</p>
      </section>
      <small>Escrituras tomadas de la Nueva Biblia de las Américas (NBLA), Copyright © 2005 por The Lockman Foundation. Usadas con permiso.{" "}
        <a href="https://www.nuevabiblia.com/" target="_blank" rel="noopener noreferrer">www.NuevaBiblia.com</a>
      </small>
    </div>
  );
}
