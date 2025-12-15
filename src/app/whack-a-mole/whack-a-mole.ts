import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { interval, Subscription } from 'rxjs';

interface Hole {
  id: number;
  hasMole: boolean;
  isWhacked: boolean;
}

@Component({
  selector: 'app-whack-a-mole',
  imports: [CommonModule],
  templateUrl: './whack-a-mole.html',
  styleUrl: './whack-a-mole.css',
})
export class WhackAMole implements OnInit, OnDestroy {
  holes: Hole[] = [];
  score = 0;
  timeLeft = 30;
  gameActive = false;
  private moleSubscription?: Subscription;
  private timerSubscription?: Subscription;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    // Initialize 9 holes (3x3 grid)
    for (let i = 0; i < 9; i++) {
      this.holes.push({ id: i, hasMole: false, isWhacked: false });
    }
  }

  ngOnDestroy() {
    this.stopGame();
  }

  startGame() {
    this.score = 0;
    this.timeLeft = 30;
    this.gameActive = true;
    this.holes.forEach(hole => {
      hole.hasMole = false;
      hole.isWhacked = false;
    });

    // Spawn moles every 800ms using RxJS interval
    this.moleSubscription = interval(800).subscribe(() => {
      this.spawnMole();
      this.cdr.detectChanges();
    });

    // Countdown timer using RxJS interval
    this.timerSubscription = interval(1000).subscribe(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.endGame();
      }
      this.cdr.detectChanges();
    });
  }

  spawnMole() {
    // Remove existing moles
    this.holes.forEach(hole => {
      hole.hasMole = false;
      hole.isWhacked = false;
    });

    // Spawn 1-2 random moles
    const moleCount = Math.random() > 0.5 ? 2 : 1;
    for (let i = 0; i < moleCount; i++) {
      const randomIndex = Math.floor(Math.random() * this.holes.length);
      this.holes[randomIndex].hasMole = true;
    }

    // Auto-hide moles after 700ms if not whacked
    setTimeout(() => {
      this.holes.forEach(hole => {
        if (hole.hasMole && !hole.isWhacked) {
          hole.hasMole = false;
        }
      });
      this.cdr.detectChanges();
    }, 700);
  }

  whackMole(hole: Hole) {
    if (!this.gameActive || !hole.hasMole || hole.isWhacked) {
      return;
    }

    hole.isWhacked = true;
    this.score += 10;

    // Hide mole after whacking
    setTimeout(() => {
      hole.hasMole = false;
      hole.isWhacked = false;
      this.cdr.detectChanges();
    }, 200);
  }

  endGame() {
    this.gameActive = false;
    this.stopGame();
  }

  stopGame() {
    if (this.moleSubscription) {
      this.moleSubscription.unsubscribe();
    }
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }
}
