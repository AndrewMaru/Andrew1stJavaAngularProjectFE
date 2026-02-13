import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ItemService } from '../../services/item.service';
import { Item } from '../../models/item.model';

@Component({
  selector: 'app-item-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './item-table.component.html',
  styleUrls: ['./item-table.component.css']
})

export class ItemTableComponent implements OnInit{
  items: Item[] = [];
  newItem: Item = { name: '', description: '' };
  editId: number | null = null;
  editItem: Item = { name: '', description: '' };
  searchId: string = '';
  searchName: string = '';

  constructor(private itemService: ItemService) {
    // this.loadItems();
  }

   ngOnInit() {
    this.loadItems();
  }

  loadItems(): void {
    this.itemService.getItems().subscribe(data => {
      if(data.length > 0){
        this.items = data;
      }
      console.log('Data Loaded from service: ', data);
    });
  }
  

  addItem(): void {
    if (!this.newItem.name || !this.newItem.description) return;
    this.itemService.addItem(this.newItem).subscribe(item => {
      this.items.push(item);
      this.newItem = { name: '', description: '' };
    });
  }

  startEdit(item: Item): void {
    this.editId = item.id!;
    this.editItem = { ...item };
  }

  saveEdit(): void {
    if (this.editId !== null) {
      this.itemService.updateItem(this.editId, this.editItem).subscribe(updated => {
        const idx = this.items.findIndex(i => i.id === this.editId);
        if (idx > -1) this.items[idx] = updated;
        this.editId = null;
      });
    }
  }

  cancelEdit(): void {
    this.editId = null;
  }

  deleteItem(id: number | undefined): void {
    if (!id) return;
    this.itemService.deleteItem(id).subscribe(() => {
      this.items = this.items.filter(item => item.id !== id);
    });
  }

  searchById() : void{
    if(!this.searchId) return;
    this.itemService.getItemById(Number(this.searchId)).subscribe({
      next: (item) => this.items = [item],
      error: () => this.items = []
    });
  }

  searchByName() : void{
    if(!this.searchName) return;
    this.itemService.getItemsByName(this.searchName).subscribe({
      next: (data) =>this.items = data,
      error: () =>this.items = []
    })
  }

  resetSearch(): void{
    this.loadItems();
    this.searchId = '';
    this.searchName = '';
  }
}