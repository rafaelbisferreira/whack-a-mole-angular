import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { interval, Subscription } from 'rxjs';

interface Hole {
  id: number;
  hasMole: boolean;
  isWhacked: boolean;
  scorePopup?: boolean;
  escaped?: boolean;
}

@Component({
  selector: 'app-whack-a-mole',
  imports: [CommonModule],
  templateUrl: './whack-a-mole.html',
  styleUrl: './whack-a-mole.css',
})
export class WhackAMole implements OnInit, OnDestroy {
  holes: Hole[] = [];
  score = 0; // Current stage score
  totalScore = 0; // Overall score across all stages
  timeLeft = 30;
  gameActive = false;
  stage = 1;
  stageJustAdvanced = false;
  private moleSubscription?: Subscription;
  private timerSubscription?: Subscription;
  private moleSpeed = 800; // Base spawn interval
  private moleVisibility = 700; // How long mole stays visible

  constructor(private cdr: ChangeDetectorRef) {}

  get scoreNeededForNextStage(): number {
    // Arithmetic progression: 10, 13, 16, 19, 22...
    return 10 + ((this.stage - 1) * 3);
  }

  get progressToNextStage(): number {
    return Math.min(100, Math.max(0, (this.score / this.scoreNeededForNextStage) * 100));
  }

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
    this.totalScore = 0;
    this.timeLeft = 30;
    this.stage = 1;
    this.gameActive = true;
    this.moleSpeed = 800;
    this.moleVisibility = 700;
    this.stageJustAdvanced = false;
    
    this.holes.forEach(hole => {
      hole.hasMole = false;
      hole.isWhacked = false;
      hole.scorePopup = false;
      hole.escaped = false;
    });

    this.startMoleSpawning();

    // Countdown timer using RxJS interval
    this.timerSubscription = interval(1000).subscribe(() => {
      if (!this.gameActive) return;
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.endGame();
      }
      this.cdr.markForCheck();
      this.cdr.detectChanges();
    });
    
    this.cdr.detectChanges();
  }

  startMoleSpawning() {
    // Clean up existing subscription
    if (this.moleSubscription) {
      this.moleSubscription.unsubscribe();
    }

    // Spawn moles at current speed
    this.moleSubscription = interval(this.moleSpeed).subscribe(() => {
      if (!this.gameActive) return;
      this.spawnMole();
      this.cdr.markForCheck();
      this.cdr.detectChanges();
    });
  }

  spawnMole() {
    if (!this.gameActive) return;

    // Clean up finished moles
    this.holes.forEach(hole => {
      if (!hole.hasMole) {
        hole.isWhacked = false;
        hole.scorePopup = false;
        hole.escaped = false;
      }
    });

    // Spawn 1-3 random moles (more moles at higher stages)
    const baseMoleCount = this.stage >= 5 ? 3 : this.stage >= 3 ? 2 : 1;
    const moleCount = Math.floor(Math.random() * baseMoleCount) + 1;
    
    const availableHoles = this.holes.filter(h => !h.hasMole);
    const selectedHoles: Hole[] = [];
    
    for (let i = 0; i < Math.min(moleCount, availableHoles.length); i++) {
      const randomIndex = Math.floor(Math.random() * availableHoles.length);
      const selectedHole = availableHoles.splice(randomIndex, 1)[0];
      selectedHoles.push(selectedHole);
    }

    // Set up new moles
    selectedHoles.forEach(hole => {
      hole.hasMole = true;
      hole.isWhacked = false;
      hole.scorePopup = false;
      hole.escaped = false;
    });

    this.cdr.detectChanges();

    // Auto-hide moles after visibility duration if not whacked
    selectedHoles.forEach(hole => {
      setTimeout(() => {
        if (hole.hasMole && !hole.isWhacked && this.gameActive) {
          // Mark as escaped for exit animation
          hole.escaped = true;
          this.cdr.detectChanges();
          
          // Hide after animation completes
          setTimeout(() => {
            hole.hasMole = false;
            hole.escaped = false;
            this.cdr.detectChanges();
          }, 250);
        }
      }, this.moleVisibility);
    });
  }

  whackMole(hole: Hole) {
    // Only check if game is active and mole is present
    if (!this.gameActive || !hole.hasMole) {
      return;
    }

    // Prevent double-scoring the same mole
    if (hole.isWhacked) {
      return;
    }

    // Cannot score on escaped moles
    if (hole.escaped) {
      return;
    }

    // Mark as whacked immediately
    hole.isWhacked = true;
    hole.scorePopup = true;
    
    // Update scores immediately - 1 point per hit
    this.score += 1;
    this.totalScore += 1;

    // Force immediate UI update
    this.cdr.detectChanges();

    // Check if player should advance to next stage
    this.checkStageAdvancement();

    // Hide score popup after 400ms
    setTimeout(() => {
      hole.scorePopup = false;
      this.cdr.detectChanges();
    }, 400);

    // Hide mole after brief delay
    setTimeout(() => {
      hole.hasMole = false;
      hole.isWhacked = false;
      this.cdr.detectChanges();
    }, 250);
  }

  checkStageAdvancement() {
    // Check if current stage score reached the threshold
    const threshold = this.scoreNeededForNextStage;
    if (this.score >= threshold) {
      this.advanceStage();
    }
  }

  advanceStage() {
    this.stage++;
    this.score = 0; // Reset stage score
    this.stageJustAdvanced = true;
    
    // Add fixed bonus time
    const timeBonus = 10; // Always 10 seconds
    this.timeLeft += timeBonus;
    
    // Increase difficulty - faster spawn and shorter visibility
    this.moleSpeed = Math.max(300, 800 - (this.stage * 80)); // Gets faster, min 300ms
    this.moleVisibility = Math.max(250, 700 - (this.stage * 70)); // Stays less, min 250ms
    
    // Restart mole spawning with new speed
    this.startMoleSpawning();
    
    // Clear stage notification after 2 seconds
    setTimeout(() => {
      this.stageJustAdvanced = false;
      this.cdr.detectChanges();
    }, 2000);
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
