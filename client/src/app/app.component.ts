import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <main class="app-shell">
      <header class="app-header">
        <h1>{{ title }}</h1>
      </header>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }

      .app-shell {
        min-height: 100vh;
        margin: 0;
        background: #f5f7fb;
        color: #172033;
        font-family: Arial, Helvetica, sans-serif;
      }

      .app-header {
        padding: 1.5rem 2rem;
        background: #ffffff;
        border-bottom: 1px solid #dfe4ec;
      }

      h1 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly title = 'Orders Live';
}