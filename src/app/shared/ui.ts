import { AfterViewInit, Directive, ElementRef, Pipe, PipeTransform, inject } from '@angular/core';

@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  transform(minutes: number): string {
    const h = Math.floor(minutes / 60), m = minutes % 60;
    return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m} min`;
  }
}

@Directive({ selector: '[mmAutofocus]' })
export class AutofocusDirective implements AfterViewInit {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  ngAfterViewInit() { this.el.nativeElement.focus(); }
}
