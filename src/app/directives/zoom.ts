import { Directive, ElementRef, HostListener, Renderer2 } from '@angular/core';

@Directive({ selector: '[appZoom]', standalone: true })
export class Zoom {
  isZoomed: boolean = false;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  @HostListener('click') onClick() {
    this.isZoomed = !this.isZoomed;
    if (this.isZoomed) {
      this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(2)');
      this.renderer.setStyle(this.el.nativeElement, 'transition', '0.3s');
      this.renderer.setStyle(this.el.nativeElement, 'cursor', 'zoom-out');
      this.renderer.setStyle(this.el.nativeElement, 'z-index', '999');
      this.renderer.setStyle(this.el.nativeElement, 'position', 'relative');
    } else {
      this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1)');
      this.renderer.setStyle(this.el.nativeElement, 'cursor', 'zoom-in');
    }
  }

  @HostListener('mouseenter') onEnter() {
    if (!this.isZoomed) {
      this.renderer.setStyle(this.el.nativeElement, 'cursor', 'zoom-in');
    }
  }
}