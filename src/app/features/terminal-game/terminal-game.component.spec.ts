import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { TerminalGameComponent } from './terminal-game.component';
import { PythonGameRuntimeService } from '../../shared/services/python-game-runtime.service';

class RuntimeStub {
  readonly loading = signal(false);
  readonly ready = signal(true);
  readonly output = signal(['Welcome to the test game.']);
  readonly prompt = signal('Enter your move =>');
  readonly running = signal(false);
  readonly error = signal<string | null>(null);

  readonly load = vi.fn().mockName('load');
  readonly submit = vi.fn().mockName('submit');
  readonly reset = vi.fn().mockName('reset');
}

describe('TerminalGameComponent', () => {
  let fixture: ComponentFixture<TerminalGameComponent>;
  let runtime: RuntimeStub;

  beforeEach(async () => {
    runtime = new RuntimeStub();

    await TestBed.configureTestingModule({
      imports: [TerminalGameComponent],
      providers: [
        provideRouter([]),
        { provide: PythonGameRuntimeService, useValue: runtime },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {
                title: 'Space Adventure Text Game',
                description: 'A small text-based game set on your ship.',
                gameId: 'space-adventure',
                sourceRepoLink:
                  'https://github.com/eslutz/Space-Adventure-Text-Game',
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TerminalGameComponent);
    fixture.detectChanges();
  });

  it('loads the game id from route data and renders the terminal output', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(runtime.load).toHaveBeenCalledTimes(1);
    expect(runtime.load).toHaveBeenCalledWith('space-adventure');
    expect(element.querySelector('h1')?.textContent).toContain(
      'Space Adventure Text Game'
    );
    expect(element.querySelector('.terminal-output')?.textContent).toContain(
      'Welcome to the test game.'
    );
    expect(element.querySelector('.terminal-prompt')?.textContent).toContain(
      'Enter your move =>'
    );
    expect(element.querySelector('a[href="/projects"]')?.textContent).toContain(
      'Back to Projects'
    );
  });

  it('submits typed commands and clears the input', () => {
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('input[name="command"]');
    const submit = element.querySelector<HTMLButtonElement>('button[type="submit"]');

    input!.value = 'help';
    input!.dispatchEvent(new Event('input'));
    submit!.click();
    fixture.detectChanges();

    expect(runtime.submit).toHaveBeenCalledTimes(1);
    expect(runtime.submit).toHaveBeenCalledWith('help');
    expect(input!.value).toBe('');
  });

  it('removes quick commands and restarts the game', () => {
    const element = fixture.nativeElement as HTMLElement;
    const restart = element.querySelector<HTMLButtonElement>(
      'button[data-testid="restart-game"]'
    );

    restart!.click();

    expect(element.querySelector('button[data-command]')).toBeNull();
    expect(runtime.reset).toHaveBeenCalled();
  });

  it('renders runtime errors as alerts', () => {
    runtime.error.set('Runtime failed');
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]');

    expect(alert.textContent).toContain('Runtime failed');
  });
});
