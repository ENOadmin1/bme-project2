const schedule = [
  { label: "Morning gym hours", time: "7:00 AM–12:00 PM" },
  { label: "Morning group session", time: "9:00 AM–11:00 AM" },
  { label: "Evening gym hours", time: "5:00 PM–9:00 PM" },
  { label: "Evening group session", time: "Starts at 7:00 PM" },
];

export default function GymSchedule() {
  return (
    <section className="gym-schedule" aria-label="BME gym and group session schedule">
      <p className="gym-schedule-title">Gym hours and group sessions</p>
      <div className="gym-schedule-grid">
        {schedule.map((item) => (
          <article className="gym-schedule-item" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.time}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}
