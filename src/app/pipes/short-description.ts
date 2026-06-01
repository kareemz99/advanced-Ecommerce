import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'shortDesc', standalone: true })
export class ShortDescription implements PipeTransform {
  transform(value: string, wordCount: number = 5): string {
    if (!value) return '';
    const words = value.split(' ');
    if (words.length <= wordCount) return value;
    return words.slice(0, wordCount).join(' ') + '...';
  }
}