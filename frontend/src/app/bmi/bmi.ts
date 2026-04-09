import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-bmi',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './bmi.html',
  styleUrl: './bmi.scss',
})
export class BmiComponent {

  weight: number | null = null
  height: number | null = null
  result: number | null = null
  bmiCategory = ''

  calculate(): void {
    if (this.weight == null || this.height == null) {
      alert('Enter both weight and height.')
      return
    }

    const w = Number(this.weight)
    const h = Number(this.height)

    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
      alert('Use positive numbers for weight (kg) and height (m).')
      return
    }

    // Typical adult height in meters is roughly 1.0–2.3; catch cm or typos (e.g. 175 instead of 1.75)
    if (h > 2.8) {
      alert(
        'Height looks too large for meters. Example: 175 cm → enter 1.75 m, not 175.',
      )
      return
    }

    const bmi = Math.round((w / (h * h)) * 100) / 100
    this.result = bmi
    this.bmiCategory = this.categoryForBmi(bmi)
  }

  private categoryForBmi(bmi: number): string {
    if (bmi < 18.5) return 'Below typical range (underweight)'
    if (bmi < 25) return 'Typical healthy range'
    if (bmi < 30) return 'Above typical range (overweight)'
    return 'Well above typical range — consider speaking with a clinician'
  }
}
