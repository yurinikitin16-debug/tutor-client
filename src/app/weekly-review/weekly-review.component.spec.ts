import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WeeklyReviewComponent } from './weekly-review.component';

describe('WeeklyReviewComponent', () => {
  let component: WeeklyReviewComponent;
  let fixture: ComponentFixture<WeeklyReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeeklyReviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WeeklyReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
