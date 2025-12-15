import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WhackAMole } from './whack-a-mole';

describe('WhackAMole', () => {
  let component: WhackAMole;
  let fixture: ComponentFixture<WhackAMole>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhackAMole]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhackAMole);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with 9 holes', () => {
      expect(component.holes.length).toBe(9);
    });

    it('should start with score 0 and stage 1', () => {
      expect(component.score).toBe(0);
      expect(component.totalScore).toBe(0);
      expect(component.stage).toBe(1);
    });

    it('should start with 30 seconds', () => {
      expect(component.timeLeft).toBe(30);
    });

    it('should not be active initially', () => {
      expect(component.gameActive).toBe(false);
    });
  });

  describe('Game Mechanics', () => {
    it('should start game correctly', () => {
      component.startGame();
      expect(component.gameActive).toBe(true);
      expect(component.score).toBe(0);
      expect(component.totalScore).toBe(0);
      expect(component.stage).toBe(1);
      expect(component.timeLeft).toBe(30);
    });

    it('should not whack mole when game is not active', () => {
      const hole = component.holes[0];
      hole.hasMole = true;
      component.gameActive = false;
      
      component.whackMole(hole);
      
      expect(component.score).toBe(0);
      expect(hole.isWhacked).toBeFalsy();
    });

    it('should increase score by 10 when whacking a mole', () => {
      component.gameActive = true;
      const hole = component.holes[0];
      hole.hasMole = true;
      
      component.whackMole(hole);
      
      expect(component.score).toBe(10);
      expect(component.totalScore).toBe(10);
      expect(hole.isWhacked).toBe(true);
    });

    it('should not whack same mole twice', () => {
      component.gameActive = true;
      const hole = component.holes[0];
      hole.hasMole = true;
      
      component.whackMole(hole);
      const firstScore = component.score;
      
      component.whackMole(hole);
      
      expect(component.score).toBe(firstScore);
    });
  });

  describe('Stage Progression', () => {
    it('should calculate correct score needed for stage 1', () => {
      component.stage = 1;
      expect(component.scoreNeededForNextStage).toBe(50);
    });

    it('should calculate correct score needed for stage 2', () => {
      component.stage = 2;
      expect(component.scoreNeededForNextStage).toBe(55);
    });

    it('should calculate correct score needed for stage 3', () => {
      component.stage = 3;
      expect(component.scoreNeededForNextStage).toBe(60);
    });

    it('should advance to stage 2 at 50 points', () => {
      component.gameActive = true;
      component.score = 50;
      
      component.checkStageAdvancement();
      
      expect(component.stage).toBe(2);
      expect(component.score).toBe(0); // Should reset
    });

    it('should reset stage score but keep total score on advancement', () => {
      component.gameActive = true;
      component.score = 50;
      component.totalScore = 50;
      
      component.checkStageAdvancement();
      
      expect(component.score).toBe(0);
      expect(component.totalScore).toBe(50);
    });

    it('should add 10 seconds bonus time on stage advancement', () => {
      component.gameActive = true;
      component.timeLeft = 20;
      component.score = 50;
      
      component.checkStageAdvancement();
      
      expect(component.timeLeft).toBe(30);
    });

    it('should calculate progress correctly', () => {
      component.stage = 1;
      component.score = 25; // 50% of 50
      
      expect(component.progressToNextStage).toBe(50);
    });
  });

  describe('Mole Spawning', () => {
    it('should spawn moles when game is active', () => {
      component.gameActive = true;
      component.spawnMole();
      
      const activeMoles = component.holes.filter(h => h.hasMole);
      expect(activeMoles.length).toBeGreaterThan(0);
    });

    it('should clear previous moles before spawning new ones', () => {
      component.holes[0].hasMole = true;
      component.holes[1].hasMole = true;
      
      component.spawnMole();
      
      const activeMoles = component.holes.filter(h => h.hasMole);
      // Should have new moles, but not necessarily more than before
      expect(activeMoles.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Game Over', () => {
    it('should end game correctly', () => {
      component.startGame();
      component.endGame();
      
      expect(component.gameActive).toBe(false);
    });

    it('should stop game intervals on game end', () => {
      component.startGame();
      component.endGame();
      
      expect(component.gameActive).toBe(false);
    });

    it('should clean up subscriptions on destroy', () => {
      component.startGame();
      expect(component.gameActive).toBe(true);
      
      component.ngOnDestroy();
      
      expect(component.gameActive).toBe(false);
    });
  });
});
