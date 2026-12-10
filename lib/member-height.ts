export type HeightFeetAndInches = {
  feet: number;
  inches: number;
};

export function heightFeetInchesToCentimeters(feet: number, inches: number): number | null {
  if (
    !Number.isInteger(feet)
    || feet < 2
    || feet > 8
    || !Number.isFinite(inches)
    || inches < 0
    || inches > 11.9
  ) {
    return null;
  }
  const centimeters = (feet * 12 + inches) * 2.54;
  if (centimeters < 80 || centimeters > 250) return null;
  return Math.round(centimeters * 10) / 10;
}

export function centimetersToHeightFeetInches(centimeters: number): HeightFeetAndInches {
  const totalInches = centimeters / 2.54;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round((totalInches - feet * 12) * 10) / 10;
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function formatHeightFeetInches(centimeters: number | null): string {
  if (centimeters === null) return "Not provided";
  const { feet, inches } = centimetersToHeightFeetInches(centimeters);
  return `${feet} ft ${inches} in`;
}
