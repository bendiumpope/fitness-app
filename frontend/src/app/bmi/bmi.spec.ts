import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BmiComponent } from './bmi';
import { routerTestProviders } from '../test-helpers';

describe('BmiComponent', () => {
  let component: BmiComponent;
  let fixture: ComponentFixture<BmiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BmiComponent],
      providers: [...routerTestProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(BmiComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
