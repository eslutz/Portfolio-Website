import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { ErrorComponent } from './error.component';

describe('ErrorComponent', () => {
  let fixture: ComponentFixture<ErrorComponent>;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [ErrorComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorComponent);
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('counts down once per second', () => {
    fixture.detectChanges();

    expect(fixture.componentInstance.countdown()).toBe(15);
    vi.advanceTimersByTime(3000);
    expect(fixture.componentInstance.countdown()).toBe(12);
  });

  it('navigates home and stops when the countdown reaches zero', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.detectChanges();

    vi.advanceTimersByTime(15000);
    expect(fixture.componentInstance.countdown()).toBe(0);
    expect(navigateSpy).toHaveBeenCalledWith('/');

    vi.advanceTimersByTime(5000);
    expect(fixture.componentInstance.countdown()).toBe(0);
  });

  it('clears its interval on destroy', () => {
    fixture.detectChanges();

    vi.advanceTimersByTime(2000);
    expect(fixture.componentInstance.countdown()).toBe(13);

    fixture.destroy();

    vi.advanceTimersByTime(10000);
    expect(fixture.componentInstance.countdown()).toBe(13);
  });
});
