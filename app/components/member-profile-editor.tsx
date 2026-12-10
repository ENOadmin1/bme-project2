"use client";

import { useRef, useState } from "react";
import { updateMemberProfile } from "../actions/members";
import { centimetersToHeightFeetInches, formatHeightFeetInches } from "../../lib/member-height";

type MemberProfile = {
  full_name: string;
  phone: string | null;
  age: number | null;
  sex: string | null;
  weight_kg: number | null;
  height_cm: number | null;
  goal: string | null;
  experience: string | null;
  training_days: number | null;
  limitations: string | null;
} | null;

type MemberProfileEditorProps = {
  memberName: string;
  profile: MemberProfile;
  startEditing?: boolean;
};

function calculateBmi(
  weight: number | string | null,
  heightFeet: number | string | null,
  heightInches: number | string | null,
) {
  const parsedWeight = Number(weight);
  const parsedFeet = Number(heightFeet);
  const parsedInches = Number(heightInches);
  const totalInches = parsedFeet * 12 + parsedInches;
  if (
    !Number.isFinite(parsedWeight)
    || parsedWeight < 20
    || parsedWeight > 400
    || !Number.isInteger(parsedFeet)
    || parsedFeet < 2
    || parsedFeet > 8
    || !Number.isFinite(parsedInches)
    || parsedInches < 0
    || parsedInches > 11.9
    || totalInches < 31.5
    || totalInches > 98.4
  ) {
    return null;
  }
  const heightMeters = totalInches * 0.0254;
  return parsedWeight / (heightMeters * heightMeters);
}

function formatValue(value: string | number | null | undefined, suffix = "") {
  return value === null || value === undefined || value === "" ? "Not provided" : `${value}${suffix}`;
}

function calculateBmiFromCentimeters(weight: number | null, heightCm: number | null) {
  if (
    weight === null
    || heightCm === null
    || !Number.isFinite(weight)
    || weight < 20
    || weight > 400
    || !Number.isFinite(heightCm)
    || heightCm < 80
    || heightCm > 250
  ) {
    return null;
  }
  const heightMeters = heightCm / 100;
  return weight / (heightMeters * heightMeters);
}

function getBmiCategory(bmi: number | null, age: number | null) {
  if (bmi === null) return "Add height and weight";
  if (age === null || age < 20) return "Adult categories do not apply";
  if (bmi < 18.5) return "Below adult reference range";
  if (bmi < 25) return "Within adult reference range";
  if (bmi < 30) return "Above adult reference range";
  return "Higher adult reference range";
}

export default function MemberProfileEditor({ memberName, profile, startEditing = false }: MemberProfileEditorProps) {
  const initialHeight = profile?.height_cm === null || profile?.height_cm === undefined
    ? { feet: "", inches: "" }
    : centimetersToHeightFeetInches(profile.height_cm);
  const [isEditing, setIsEditing] = useState(!profile || startEditing);
  const [age, setAge] = useState(profile?.age?.toString() ?? "");
  const [weightKg, setWeightKg] = useState(profile?.weight_kg?.toString() ?? "");
  const [heightFeet, setHeightFeet] = useState(String(initialHeight.feet || ""));
  const [heightInches, setHeightInches] = useState(String(initialHeight.inches || ""));
  const formRef = useRef<HTMLFormElement>(null);
  const bmi = calculateBmi(weightKg, heightFeet, heightInches);
  const savedBmi = profile?.weight_kg !== null && profile?.weight_kg !== undefined
    && profile.height_cm !== null && profile.height_cm !== undefined
    ? calculateBmiFromCentimeters(profile.weight_kg, profile.height_cm)
    : null;

  return (
    <section className="account-panel account-profile-panel" id="profile">
      <p className="eyebrow"><span /> Member profile</p>
      <h2>Your training profile</h2>
      <p className="member-form-note">Keep the details that help BME personalize your training. Your profile is private to you and authorized BME administrators.</p>

      <section className="profile-summary" aria-labelledby="profile-summary-title">
        <div className="profile-summary-heading">
          <div>
            <p className="eyebrow"><span /> Saved details</p>
            <h3 id="profile-summary-title">Your profile overview</h3>
          </div>
          <div className="profile-summary-heading-actions">
            <span className="profile-summary-private">Private to you and authorized BME administrators</span>
            {profile && !isEditing && (
              <button className="text-button profile-edit-button" type="button" onClick={() => setIsEditing(true)}>Edit details</button>
            )}
          </div>
        </div>
        <table className="profile-details-table">
          <tbody>
            <tr><th scope="row">Full name</th><td>{profile?.full_name || memberName}</td></tr>
            <tr><th scope="row">Phone</th><td>{formatValue(profile?.phone)}</td></tr>
            <tr><th scope="row">Age</th><td>{formatValue(profile?.age, profile?.age ? " years" : "")}</td></tr>
            <tr><th scope="row">Sex</th><td>{formatValue(profile?.sex)}</td></tr>
            <tr><th scope="row">Weight</th><td>{formatValue(profile?.weight_kg, profile?.weight_kg ? " kg" : "")}</td></tr>
            <tr><th scope="row">Height</th><td>{formatHeightFeetInches(profile?.height_cm ?? null)}</td></tr>
            <tr><th scope="row">Main goal</th><td>{formatValue(profile?.goal)}</td></tr>
            <tr><th scope="row">Experience</th><td>{formatValue(profile?.experience)}</td></tr>
            <tr><th scope="row">Training days/week</th><td>{formatValue(profile?.training_days)}</td></tr>
            <tr><th scope="row">Notes for your coach</th><td>{formatValue(profile?.limitations)}</td></tr>
          </tbody>
        </table>
        <div className="bmi-summary">
          <div><span>Estimated BMI</span><strong>{savedBmi === null ? "—" : savedBmi.toFixed(1)}</strong></div>
          <p>{getBmiCategory(savedBmi, profile?.age ?? null)}</p>
        </div>
        <p className="profile-summary-disclaimer">BMI is a screening estimate, not a diagnosis. It does not account for muscle, body composition, or individual health. Adult reference categories are not suitable for people under 20.</p>
        <section className="bmi-guide" aria-labelledby="bmi-guide-title">
          <h4 id="bmi-guide-title">Understanding the adult BMI guide</h4>
          <p>For adults aged 20 and over, these ranges are common screening references—not a personal health assessment.</p>
          <table>
            <thead><tr><th scope="col">BMI</th><th scope="col">Adult reference category</th></tr></thead>
            <tbody>
              <tr><td>Below 18.5</td><td>Below reference range</td></tr>
              <tr><td>18.5–24.9</td><td>Reference range</td></tr>
              <tr><td>25.0–29.9</td><td>Above reference range</td></tr>
              <tr><td>30.0 and above</td><td>Higher reference range</td></tr>
            </tbody>
          </table>
          <p>For anyone under 20, BMI needs age- and sex-specific interpretation. Talk with a qualified health professional if you need personal guidance.</p>
        </section>
      </section>

      {isEditing ? (
      <form ref={formRef} action={updateMemberProfile} className="member-form profile-form">
        <fieldset className="profile-group">
          <legend>Personal details</legend>
          <div className="profile-field-grid">
            <div className="profile-field">
              <label htmlFor="fullName">Full name</label>
              <input id="fullName" name="fullName" defaultValue={profile?.full_name || memberName} maxLength={80} required />
            </div>
            <div className="profile-field">
              <label htmlFor="phone">Phone number</label>
              <input id="phone" name="phone" type="tel" maxLength={25} defaultValue={profile?.phone ?? ""} />
            </div>
            <div className="profile-field">
              <label htmlFor="age">Age</label>
              <input id="age" name="age" type="number" min={13} max={120} step={1} value={age} onChange={(event) => setAge(event.target.value)} />
            </div>
            <div className="profile-field">
              <label htmlFor="sex">Sex</label>
              <select id="sex" name="sex" defaultValue={profile?.sex ?? ""}>
                <option value="">Prefer not to say</option>
                <option>Female</option>
                <option>Male</option>
                <option>Intersex</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="profile-group">
          <legend>Measurements</legend>
          <div className="profile-field-grid profile-field-grid-two">
            <div className="profile-field">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input id="weightKg" name="weightKg" type="number" min={20} max={400} step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} />
            </div>
            <div className="profile-field-grid profile-height-fields">
              <div className="profile-field">
                <label htmlFor="heightFeet">Height (feet)</label>
                <input id="heightFeet" name="heightFeet" type="number" min={2} max={8} step={1} value={heightFeet} onChange={(event) => setHeightFeet(event.target.value)} />
              </div>
              <div className="profile-field">
                <label htmlFor="heightInches">Additional inches</label>
                <input id="heightInches" name="heightInches" type="number" min={0} max={11.9} step="0.1" value={heightInches} onChange={(event) => setHeightInches(event.target.value)} />
              </div>
            </div>
          </div>
          <div className="bmi-preview" aria-live="polite">
            <span>BMI preview</span>
            <strong>{bmi === null ? "Enter valid weight and height" : bmi.toFixed(1)}</strong>
            <small>{getBmiCategory(bmi, age ? Number(age) : null)}. This is a general estimate, not a diagnosis.</small>
          </div>
        </fieldset>

        <fieldset className="profile-group">
          <legend>Training preferences</legend>
          <div className="profile-field-grid">
            <div className="profile-field">
              <label htmlFor="goal">Main goal</label>
              <select id="goal" name="goal" defaultValue={profile?.goal ?? ""}>
                <option value="">Choose if you wish</option>
                <option>General fitness</option>
                <option>Build strength</option>
                <option>Improve endurance</option>
                <option>Improve flexibility and mobility</option>
                <option>Weight management</option>
                <option>Manage stress</option>
                <option>Other / discuss with a coach</option>
              </select>
            </div>
            <div className="profile-field">
              <label htmlFor="experience">Experience level</label>
              <select id="experience" name="experience" defaultValue={profile?.experience ?? ""}>
                <option value="">Choose if you wish</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div className="profile-field">
              <label htmlFor="trainingDays">Training days per week</label>
              <input id="trainingDays" name="trainingDays" type="number" min={1} max={7} step={1} defaultValue={profile?.training_days ?? ""} />
            </div>
          </div>
        </fieldset>

        <fieldset className="profile-group">
          <legend>Notes for your coach</legend>
          <div className="profile-field profile-field-full">
            <label htmlFor="limitations">Movement limitations or injuries to discuss</label>
            <textarea id="limitations" name="limitations" maxLength={500} rows={3} defaultValue={profile?.limitations ?? ""} />
          </div>
          <p className="member-form-note">Share only what is relevant to exercise planning. This is not a medical record or medical advice.</p>
        </fieldset>
        <div className="profile-form-actions">
          <button className="button button-primary" type="submit">Save profile</button>
          {profile && <button className="button button-ghost" type="button" onClick={() => { formRef.current?.reset(); setAge(profile.age?.toString() ?? ""); setWeightKg(profile.weight_kg?.toString() ?? ""); setHeightFeet(String(initialHeight.feet || "")); setHeightInches(String(initialHeight.inches || "")); setIsEditing(false); }}>Cancel</button>}
        </div>
      </form>
      ) : (
        <p className="member-form-note profile-saved-note">Your details are saved. Use <strong>Edit details</strong> above whenever you want to update them.</p>
      )}
    </section>
  );
}
