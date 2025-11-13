"use client";

import type React from "react";

import { useRef, useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAudioManager } from "./audio-manager";
import { useI18n } from "@/contexts/i18n-context";
import { LanguageSwitcher } from "./language-switcher";

interface Block {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  image?: string; // Added image support for blocks
  imageSlice?: {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
  };
  isTemplate?: boolean;
  isDragging?: boolean;
  groupId?: string;
  attachedTo?: string; // ID of the block this is attached to
  attachmentSide?: "left" | "right" | "top" | "bottom";
  isAnimating?: boolean;
  targetX?: number;
  targetY?: number;
}

interface BlockGroup {
  id: string;
  blocks: Block[];
  x: number;
  y: number;
  width: number;
  height: number;
}

interface WinCondition {
  type: "all_connected" | "specific_groups" | "target_shape" | "minimum_groups";
  description: string;
  targetGroups?: number;
  requiredConnections?: string[][];
  allowExtraBlocks?: boolean;
}

interface Level {
  id: number;
  name: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Expert";
  blocks: Block[];
  sidebarBlocks?: Block[];
  winCondition: WinCondition;
  targetImage?: string;
  canvasWidth: number;
  canvasHeight: number;
  maxMoves?: number;
  timeLimit?: number;
}

const LEVELS: Level[] = [
  {
    id: 1,
    name: "Getting Started",
    description: "Connect all blocks into a single group",
    difficulty: "Easy",
    canvasWidth: 800,
    canvasHeight: 600,
    winCondition: {
      type: "all_connected",
      description: "Connect all blocks together",
    },
    blocks: [
      {
        id: "block1",
        x: 100,
        y: 100,
        width: 80,
        height: 80,
        color: "#3b82f6",
        image: "/blue-puzzle-piece.jpg", // Added image example
      },
      {
        id: "block2",
        x: 300,
        y: 100,
        width: 80,
        height: 80,
        color: "#ef4444",
      },
      {
        id: "block3",
        x: 200,
        y: 250,
        width: 80,
        height: 80,
        color: "#10b981",
      },
    ],
    sidebarBlocks: [
      {
        id: "template1",
        x: 0,
        y: 0,
        width: 60,
        height: 60,
        color: "#8b5cf6",
        isTemplate: true,
        image: "/purple-block-template.jpg", // Added image example
      },
    ],
  },
  {
    id: 2,
    name: "Shape Builder",
    description: "Create exactly 2 groups using template blocks",
    difficulty: "Medium",
    canvasWidth: 800,
    canvasHeight: 600,
    winCondition: {
      type: "minimum_groups",
      description: "Create exactly 2 groups",
      targetGroups: 2,
    },
    blocks: [
      {
        id: "base1",
        x: 150,
        y: 150,
        width: 80,
        height: 80,
        color: "#7c3aed",
      },
      {
        id: "base2",
        x: 450,
        y: 150,
        width: 80,
        height: 80,
        color: "#dc2626",
      },
    ],
    sidebarBlocks: [
      {
        id: "template1",
        x: 0,
        y: 0,
        width: 60,
        height: 60,
        color: "#f59e0b",
        isTemplate: true,
      },
      {
        id: "template2",
        x: 0,
        y: 0,
        width: 40,
        height: 80,
        color: "#ec4899",
        isTemplate: true,
      },
      {
        id: "template3",
        x: 0,
        y: 0,
        width: 80,
        height: 40,
        color: "#06b6d4",
        isTemplate: true,
      },
    ],
  },
  {
    id: 3,
    name: "Precision Challenge",
    description: "Connect specific blocks in the right order",
    difficulty: "Hard",
    canvasWidth: 800,
    canvasHeight: 600,
    maxMoves: 15,
    winCondition: {
      type: "specific_groups",
      description: "Connect red blocks together and blue blocks together",
      requiredConnections: [
        ["red1", "red2", "red3"],
        ["blue1", "blue2"],
      ],
    },
    blocks: [
      {
        id: "red1",
        x: 100,
        y: 100,
        width: 60,
        height: 60,
        color: "#dc2626",
      },
      {
        id: "red2",
        x: 300,
        y: 200,
        width: 60,
        height: 60,
        color: "#dc2626",
      },
      {
        id: "red3",
        x: 500,
        y: 150,
        width: 60,
        height: 60,
        color: "#dc2626",
      },
      {
        id: "blue1",
        x: 200,
        y: 350,
        width: 60,
        height: 60,
        color: "#2563eb",
      },
      {
        id: "blue2",
        x: 400,
        y: 400,
        width: 60,
        height: 60,
        color: "#2563eb",
      },
    ],
  },
  {
    id: 4,
    name: "Master Builder",
    description: "Create a complex structure with multiple groups",
    difficulty: "Expert",
    canvasWidth: 800,
    canvasHeight: 600,
    timeLimit: 120, // 2 minutes
    winCondition: {
      type: "minimum_groups",
      description: "Create at least 3 groups with 4+ blocks each",
      targetGroups: 3,
    },
    blocks: [
      {
        id: "center",
        x: 350,
        y: 250,
        width: 100,
        height: 100,
        color: "#7c3aed",
      },
    ],
    sidebarBlocks: [
      {
        id: "small",
        x: 0,
        y: 0,
        width: 40,
        height: 40,
        color: "#ef4444",
        isTemplate: true,
      },
      {
        id: "medium",
        x: 0,
        y: 0,
        width: 60,
        height: 60,
        color: "#10b981",
        isTemplate: true,
      },
      {
        id: "wide",
        x: 0,
        y: 0,
        width: 80,
        height: 40,
        color: "#f59e0b",
        isTemplate: true,
      },
      {
        id: "tall",
        x: 0,
        y: 0,
        width: 40,
        height: 80,
        color: "#06b6d4",
        isTemplate: true,
      },
    ],
  },
  {
    id: 5,
    name: "Tetris Master",
    description: "Create perfect rectangular formations",
    difficulty: "Hard",
    canvasWidth: 800,
    canvasHeight: 600,
    maxMoves: 25,
    winCondition: {
      type: "specific_groups",
      description: "Create 3 rectangular groups with no gaps",
      requiredConnections: [
        ["rect1_1", "rect1_2", "rect1_3", "rect1_4"],
        ["rect2_1", "rect2_2", "rect2_3"],
        ["rect3_1", "rect3_2"],
      ],
    },
    blocks: [
      {
        id: "rect1_1",
        x: 100,
        y: 100,
        width: 60,
        height: 60,
        color: "#dc2626",
      },
      {
        id: "rect2_1",
        x: 300,
        y: 200,
        width: 80,
        height: 40,
        color: "#2563eb",
      },
      {
        id: "rect3_1",
        x: 500,
        y: 300,
        width: 100,
        height: 50,
        color: "#16a34a",
      },
    ],
    sidebarBlocks: [
      {
        id: "square",
        x: 0,
        y: 0,
        width: 60,
        height: 60,
        color: "#dc2626",
        isTemplate: true,
      },
      {
        id: "wide_rect",
        x: 0,
        y: 0,
        width: 80,
        height: 40,
        color: "#2563eb",
        isTemplate: true,
      },
      {
        id: "long_rect",
        x: 0,
        y: 0,
        width: 100,
        height: 50,
        color: "#16a34a",
        isTemplate: true,
      },
    ],
  },
  {
    id: 6,
    name: "Ultimate Challenge",
    description: "Master of all block mechanics",
    difficulty: "Expert",
    canvasWidth: 900,
    canvasHeight: 700,
    timeLimit: 180, // 3 minutes
    maxMoves: 30,
    winCondition: {
      type: "minimum_groups",
      description: "Create 4 groups, each with at least 5 blocks",
      targetGroups: 4,
    },
    blocks: [
      {
        id: "core1",
        x: 150,
        y: 150,
        width: 80,
        height: 80,
        color: "#7c3aed",
      },
      {
        id: "core2",
        x: 400,
        y: 150,
        width: 80,
        height: 80,
        color: "#dc2626",
      },
      {
        id: "core3",
        x: 650,
        y: 150,
        width: 80,
        height: 80,
        color: "#059669",
      },
      {
        id: "core4",
        x: 300,
        y: 400,
        width: 80,
        height: 80,
        color: "#ea580c",
      },
    ],
    sidebarBlocks: [
      {
        id: "mini",
        x: 0,
        y: 0,
        width: 30,
        height: 30,
        color: "#6b7280",
        isTemplate: true,
      },
      {
        id: "small",
        x: 0,
        y: 0,
        width: 50,
        height: 50,
        color: "#3b82f6",
        isTemplate: true,
      },
      {
        id: "medium",
        x: 0,
        y: 0,
        width: 70,
        height: 70,
        color: "#10b981",
        isTemplate: true,
      },
      {
        id: "wide",
        x: 0,
        y: 0,
        width: 90,
        height: 45,
        color: "#f59e0b",
        isTemplate: true,
      },
      {
        id: "tall",
        x: 0,
        y: 0,
        width: 45,
        height: 90,
        color: "#ec4899",
        isTemplate: true,
      },
    ],
  },
];

export function BlockGame() {
  const { t, isRTL } = useI18n();

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [groups, setGroups] = useState<BlockGroup[]>([]);
  const [draggedBlock, setDraggedBlock] = useState<Block | null>(null);
  const [draggedGroup, setDraggedGroup] = useState<BlockGroup | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [nextBlockId, setNextBlockId] = useState(1);
  const [nextGroupId, setNextGroupId] = useState(1);
  const [dropTarget, setDropTarget] = useState<Block | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);
  const [templateUsageCount, setTemplateUsageCount] = useState<
    Record<string, number>
  >({});
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [showEffects, setShowEffects] = useState(true);

  const [levelCompleted, setLevelCompleted] = useState<boolean[]>(
    new Array(LEVELS.length).fill(false)
  );
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const [moveCount, setMoveCount] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [gameStartTime, setGameStartTime] = useState<number>(Date.now());
  const [showVictoryAnimation, setShowVictoryAnimation] = useState(false);

  const [dropZone, setDropZone] = useState<{
    targetBlock: Block;
    direction: "top" | "bottom" | "left" | "right";
    x: number;
    y: number;
  } | null>(null);

  const audio = useAudioManager({ enabled: audioEnabled });
  const level = LEVELS[currentLevel];

  // Initialize level
  useEffect(() => {
    if (level) {
      setBlocks([...level.blocks]);
      setGroups([]);
      setNextBlockId(level.blocks.length + 1);
      setNextGroupId(1);
      setTemplateUsageCount({});
      setIsLevelComplete(false);
      setMoveCount(0);
      setTimeRemaining(level.timeLimit || null);
      setGameStartTime(Date.now());
      setShowVictoryAnimation(false);
      setDropZone(null); // Reset drop zone on level change
    }
  }, [currentLevel, level]);

  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0 && !isLevelComplete) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev === null || prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeRemaining, isLevelComplete]);

  const checkWinCondition = useCallback(() => {
    if (!level || isLevelComplete) return false;

    const nonTemplateBlocks = blocks.filter((b) => !b.isTemplate);
    const winCondition = level.winCondition;

    switch (winCondition.type) {
      case "all_connected":
        // All blocks must be in a single group
        if (
          groups.length === 1 &&
          groups[0].blocks.length === nonTemplateBlocks.length
        ) {
          return true;
        }
        break;

      case "minimum_groups":
        // Must have at least the target number of groups
        const targetGroups = winCondition.targetGroups || 1;
        if (groups.length >= targetGroups) {
          // For expert levels, require each group to have at least 4 blocks
          if (level.difficulty === "Expert") {
            return groups.every((group) => group.blocks.length >= 4);
          }
          return true;
        }
        break;

      case "specific_groups":
        // Specific blocks must be connected in required groups
        const requiredConnections = winCondition.requiredConnections || [];
        return requiredConnections.every((requiredGroup) => {
          return groups.some((group) => {
            const groupBlockIds = group.blocks.map((b) => b.id);
            return requiredGroup.every((blockId) =>
              groupBlockIds.includes(blockId)
            );
          });
        });

      default:
        return false;
    }

    return false;
  }, [blocks, groups, level, isLevelComplete]);

  useEffect(() => {
    if (checkWinCondition() && !isLevelComplete) {
      setIsLevelComplete(true);
      setShowVictoryAnimation(true);
      audio.playLevelCompleteSound();

      // Mark level as completed
      setLevelCompleted((prev) => {
        const newCompleted = [...prev];
        newCompleted[currentLevel] = true;
        return newCompleted;
      });

      // Hide victory animation after 3 seconds
      setTimeout(() => {
        setShowVictoryAnimation(false);
      }, 3000);
    }
  }, [blocks, groups, checkWinCondition, isLevelComplete, audio, currentLevel]);

  const animateBlockToPosition = useCallback(
    (blockId: string, targetX: number, targetY: number, duration = 200) => {
      setBlocks((prev) =>
        prev.map((block) =>
          block.id === blockId
            ? { ...block, isAnimating: true, targetX, targetY }
            : block
        )
      );

      const startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function for smooth animation
        const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
        const easedProgress = easeOutCubic(progress);

        setBlocks((prev) =>
          prev.map((block) => {
            if (block.id === blockId && block.isAnimating) {
              const startX = block.x;
              const startY = block.y;
              const newX = startX + (targetX - startX) * easedProgress;
              const newY = startY + (targetY - startY) * easedProgress;

              if (progress >= 1) {
                return {
                  ...block,
                  x: targetX,
                  y: targetY,
                  isAnimating: false,
                  targetX: undefined,
                  targetY: undefined,
                };
              }
              return { ...block, x: newX, y: newY };
            }
            return block;
          })
        );

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    },
    []
  );

  const createGroup = useCallback(
    (block1: Block, block2: Block, attachmentSide: string): BlockGroup => {
      const groupId = `group_${nextGroupId}`;
      setNextGroupId((prev) => prev + 1);

      const minX = Math.min(block1.x, block2.x);
      const minY = Math.min(block1.y, block2.y);
      const maxX = Math.max(block1.x + block1.width, block2.x + block2.width);
      const maxY = Math.max(block1.y + block1.height, block2.y + block2.height);

      const group: BlockGroup = {
        id: groupId,
        blocks: [block1, block2],
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
      };

      return group;
    },
    [nextGroupId]
  );

  const addBlockToGroup = useCallback(
    (group: BlockGroup, block: Block): BlockGroup => {
      const newBlocks = [...group.blocks, block];
      const minX = Math.min(...newBlocks.map((b) => b.x));
      const minY = Math.min(...newBlocks.map((b) => b.y));
      const maxX = Math.max(...newBlocks.map((b) => b.x + b.width));
      const maxY = Math.max(...newBlocks.map((b) => b.y + b.height));

      return {
        ...group,
        blocks: newBlocks,
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
      };
    },
    []
  );

  const removeBlockFromGroup = useCallback(
    (group: BlockGroup, blockId: string): BlockGroup | null => {
      const remainingBlocks = group.blocks.filter((b) => b.id !== blockId);

      if (remainingBlocks.length < 2) {
        return null; // Group should be dissolved
      }

      const minX = Math.min(...remainingBlocks.map((b) => b.x));
      const minY = Math.min(...remainingBlocks.map((b) => b.y));
      const maxX = Math.max(...remainingBlocks.map((b) => b.x + b.width));
      const maxY = Math.max(...remainingBlocks.map((b) => b.y + b.height));

      return {
        ...group,
        blocks: remainingBlocks,
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
      };
    },
    []
  );

  const getBlockGroup = useCallback(
    (blockId: string): BlockGroup | null => {
      return (
        groups.find((group) =>
          group.blocks.some((block) => block.id === blockId)
        ) || null
      );
    },
    [groups]
  );

  const isBlockOnGroupEdge = useCallback(
    (block: Block, group: BlockGroup): boolean => {
      const groupBlocks = group.blocks.filter((b) => b.id !== block.id);

      // Check if block is on the edge by seeing if it has fewer than 4 adjacent blocks
      let adjacentCount = 0;
      const blockCenterX = block.x + block.width / 2;
      const blockCenterY = block.y + block.height / 2;

      groupBlocks.forEach((otherBlock) => {
        const otherCenterX = otherBlock.x + otherBlock.width / 2;
        const otherCenterY = otherBlock.y + otherBlock.height / 2;

        const distance = Math.sqrt(
          Math.pow(blockCenterX - otherCenterX, 2) +
            Math.pow(blockCenterY - otherCenterY, 2)
        );

        if (distance <= 100) {
          // Adjacent if close enough
          adjacentCount++;
        }
      });

      return adjacentCount < 4; // On edge if not surrounded
    },
    []
  );

  const getAttachmentPosition = useCallback(
    (
      draggedBlock: Block,
      targetBlock: Block,
      direction?: "top" | "bottom" | "left" | "right"
    ): { x: number; y: number; side: string } => {
      if (direction) {
        // Use specified direction
        switch (direction) {
          case "top":
            return {
              x: targetBlock.x,
              y: targetBlock.y - draggedBlock.height - 5,
              side: "top",
            };
          case "bottom":
            return {
              x: targetBlock.x,
              y: targetBlock.y + targetBlock.height + 5,
              side: "bottom",
            };
          case "left":
            return {
              x: targetBlock.x - draggedBlock.width - 5,
              y: targetBlock.y,
              side: "left",
            };
          case "right":
            return {
              x: targetBlock.x + targetBlock.width + 5,
              y: targetBlock.y,
              side: "right",
            };
        }
      }

      // Auto-detect direction based on mouse position (existing logic)
      const draggedCenterX = draggedBlock.x + draggedBlock.width / 2;
      const draggedCenterY = draggedBlock.y + draggedBlock.height / 2;
      const targetCenterX = targetBlock.x + targetBlock.width / 2;
      const targetCenterY = targetBlock.y + targetBlock.height / 2;

      const deltaX = draggedCenterX - targetCenterX;
      const deltaY = draggedCenterY - targetCenterY;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX > 0) {
          // Attach to right side
          return {
            x: targetBlock.x + targetBlock.width + 5,
            y: targetBlock.y,
            side: "right",
          };
        } else {
          // Attach to left side
          return {
            x: targetBlock.x - draggedBlock.width - 5,
            y: targetBlock.y,
            side: "left",
          };
        }
      } else {
        if (deltaY > 0) {
          // Attach to bottom
          return {
            x: targetBlock.x,
            y: targetBlock.y + targetBlock.height + 5,
            side: "bottom",
          };
        } else {
          // Attach to top
          return {
            x: targetBlock.x,
            y: targetBlock.y - draggedBlock.height - 5,
            side: "top",
          };
        }
      }
    },
    []
  );

  const getDropZone = useCallback(
    (mouseX: number, mouseY: number, targetBlock: Block) => {
      const blockCenterX = targetBlock.x + targetBlock.width / 2;
      const blockCenterY = targetBlock.y + targetBlock.height / 2;

      const relativeX = mouseX - blockCenterX;
      const relativeY = mouseY - blockCenterY;

      const threshold = 50; // Increased tolerance area from 20 to 50 pixels

      // Check if mouse is within the extended area around the block
      if (
        mouseX >= targetBlock.x - threshold &&
        mouseX <= targetBlock.x + targetBlock.width + threshold &&
        mouseY >= targetBlock.y - threshold &&
        mouseY <= targetBlock.y + targetBlock.height + threshold
      ) {
        // Determine which direction based on which edge is closest
        const distToTop = Math.abs(mouseY - targetBlock.y);
        const distToBottom = Math.abs(
          mouseY - (targetBlock.y + targetBlock.height)
        );
        const distToLeft = Math.abs(mouseX - targetBlock.x);
        const distToRight = Math.abs(
          mouseX - (targetBlock.x + targetBlock.width)
        );

        const minDist = Math.min(
          distToTop,
          distToBottom,
          distToLeft,
          distToRight
        );

        let direction: "top" | "bottom" | "left" | "right";
        let x: number, y: number;

        if (minDist === distToTop) {
          direction = "top";
          x = targetBlock.x;
          y = targetBlock.y - (draggedBlock?.height || 60) - 5;
        } else if (minDist === distToBottom) {
          direction = "bottom";
          x = targetBlock.x;
          y = targetBlock.y + targetBlock.height + 5;
        } else if (minDist === distToLeft) {
          direction = "left";
          x = targetBlock.x - (draggedBlock?.width || 60) - 5;
          y = targetBlock.y;
        } else {
          direction = "right";
          x = targetBlock.x + targetBlock.width + 5;
          y = targetBlock.y;
        }

        return { targetBlock, direction, x, y };
      }

      return null;
    },
    [draggedBlock]
  );

  const handlePointerDown = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
    block: Block
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLevelComplete) return; // Disable interaction when level is complete

    const blockGroup = getBlockGroup(block.id);

    if (blockGroup && blockGroup.blocks.length > 1) {
      const isOnEdge = isBlockOnGroupEdge(block, blockGroup);

      if (isOnEdge) {
        // Allow detaching this block from the group
        setDraggedBlock(block);
        setDraggedGroup(null);
      } else {
        // Drag the whole group
        setDraggedGroup(blockGroup);
        setDraggedBlock(null);
      }
    } else {
      // Single block or no group
      setDraggedBlock(block);
      setDraggedGroup(null);
    }

    setIsDragging(true);

    const gameArea = gameAreaRef.current;
    if (!gameArea) return;

    const rect = gameArea.getBoundingClientRect();

    // Get initial mouse/touch position
    let clientX, clientY;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    // Calculate offset relative to the game area
    const gameAreaX = clientX - rect.left;
    const gameAreaY = clientY - rect.top;

    setDragOffset({
      x: gameAreaX - block.x,
      y: gameAreaY - block.y,
    });

    // Mark blocks as being dragged
    if (blockGroup && !isBlockOnGroupEdge(block, blockGroup)) {
      // Mark all blocks in group as dragging
      setBlocks((prev) =>
        prev.map((b) =>
          blockGroup.blocks.some((gb) => gb.id === b.id)
            ? { ...b, isDragging: true }
            : b
        )
      );
    } else {
      // Mark only this block as dragging
      setBlocks((prev) =>
        prev.map((b) => (b.id === block.id ? { ...b, isDragging: true } : b))
      );
    }
  };

  const handleGlobalPointerMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDragging || isLevelComplete) return;

      let clientX, clientY;
      if ("touches" in e) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      const gameArea = gameAreaRef.current;
      if (!gameArea) return;

      const rect = gameArea.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      setMousePos({ x, y });

      const newX = x - dragOffset.x;
      const newY = y - dragOffset.y;

      if (draggedGroup) {
        const deltaX = newX - draggedGroup.blocks[0].x;
        const deltaY = newY - draggedGroup.blocks[0].y;

        setBlocks((prev) =>
          prev.map((block) => {
            const isInGroup = draggedGroup.blocks.some(
              (gb) => gb.id === block.id
            );
            if (isInGroup) {
              return {
                ...block,
                x: Math.max(
                  0,
                  Math.min(level.canvasWidth - block.width, block.x + deltaX)
                ),
                y: Math.max(
                  0,
                  Math.min(level.canvasHeight - block.height, block.y + deltaY)
                ),
              };
            }
            return block;
          })
        );

        // Update group position
        setGroups((prev) =>
          prev.map((group) =>
            group.id === draggedGroup.id
              ? {
                  ...group,
                  x: group.x + deltaX,
                  y: group.y + deltaY,
                }
              : group
          )
        );
      } else if (draggedBlock) {
        // Move single block
        setBlocks((prev) =>
          prev.map((block) =>
            block.id === draggedBlock.id
              ? {
                  ...block,
                  x: Math.max(
                    0,
                    Math.min(level.canvasWidth - block.width, newX)
                  ),
                  y: Math.max(
                    0,
                    Math.min(level.canvasHeight - block.height, newY)
                  ),
                }
              : block
          )
        );

        let foundDropZone = null;
        const potentialTargets = blocks.filter((block) => {
          if (block.id === draggedBlock.id || block.isTemplate) return false;
          return true;
        });

        for (const target of potentialTargets) {
          const zone = getDropZone(x, y, target);
          if (zone) {
            foundDropZone = zone;
            break;
          }
        }

        setDropZone(foundDropZone);
        setDropTarget(foundDropZone?.targetBlock || null);
      }
    },
    [
      isDragging,
      isLevelComplete,
      dragOffset,
      draggedGroup,
      draggedBlock,
      level,
      blocks,
      getDropZone,
    ]
  );

  const handleGlobalPointerUp = useCallback(() => {
    if (!isDragging) return;

    if (level.maxMoves) {
      setMoveCount((prev) => prev + 1);
    }

    // Remove dragging state from all blocks
    setBlocks((prev) => prev.map((block) => ({ ...block, isDragging: false })));

    if (draggedBlock && dropTarget && dropZone && !draggedGroup) {
      const {
        x: snapX,
        y: snapY,
        side,
      } = getAttachmentPosition(draggedBlock, dropTarget, dropZone.direction);

      animateBlockToPosition(draggedBlock.id, snapX, snapY, 200);
      audio.playAttachSound();

      // Handle group logic
      const draggedBlockGroup = getBlockGroup(draggedBlock.id);
      const targetBlockGroup = getBlockGroup(dropTarget.id);

      if (
        draggedBlockGroup &&
        targetBlockGroup &&
        draggedBlockGroup.id !== targetBlockGroup.id
      ) {
        // Merge two groups
        const mergedBlocks = [
          ...draggedBlockGroup.blocks,
          ...targetBlockGroup.blocks,
        ];
        const minX = Math.min(...mergedBlocks.map((b) => b.x));
        const minY = Math.min(...mergedBlocks.map((b) => b.y));
        const maxX = Math.max(...mergedBlocks.map((b) => b.x + b.width));
        const maxY = Math.max(...mergedBlocks.map((b) => b.y + b.height));

        const mergedGroup: BlockGroup = {
          id: `group_${nextGroupId}`,
          blocks: mergedBlocks,
          x: minX,
          y: minY,
          width: maxX - minX,
          height: maxY - minY,
        };

        setGroups((prev) => [
          ...prev.filter(
            (g) => g.id !== draggedBlockGroup.id && g.id !== targetBlockGroup.id
          ),
          mergedGroup,
        ]);
        setNextGroupId((prev) => prev + 1);
      } else if (draggedBlockGroup) {
        // Add target block to existing group
        const updatedGroup = addBlockToGroup(draggedBlockGroup, dropTarget);
        setGroups((prev) =>
          prev.map((g) => (g.id === draggedBlockGroup.id ? updatedGroup : g))
        );
      } else if (targetBlockGroup) {
        // Add dragged block to existing group
        const updatedGroup = addBlockToGroup(targetBlockGroup, draggedBlock);
        setGroups((prev) =>
          prev.map((g) => (g.id === targetBlockGroup.id ? updatedGroup : g))
        );
      } else {
        // Create new group
        const newGroup = createGroup(draggedBlock, dropTarget, side);
        setGroups((prev) => [...prev, newGroup]);
      }
    } else if (draggedBlock && !dropTarget) {
      const blockGroup = getBlockGroup(draggedBlock.id);
      if (blockGroup && blockGroup.blocks.length > 2) {
        const updatedGroup = removeBlockFromGroup(blockGroup, draggedBlock.id);
        if (updatedGroup) {
          setGroups((prev) =>
            prev.map((g) => (g.id === blockGroup.id ? updatedGroup : g))
          );
        } else {
          setGroups((prev) => prev.filter((g) => g.id !== blockGroup.id));
        }
        audio.playDetachSound();
      } else if (blockGroup && blockGroup.blocks.length === 2) {
        // Dissolve group if only 2 blocks remain
        setGroups((prev) => prev.filter((g) => g.id !== blockGroup.id));
        audio.playGroupDissolveSound();
      }
    }

    setDraggedBlock(null);
    setDraggedGroup(null);
    setDropTarget(null);
    setDropZone(null); // Clear drop zone
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
  }, [
    isDragging,
    level,
    draggedBlock,
    dropTarget,
    dropZone, // Added dropZone dependency
    draggedGroup,
    getAttachmentPosition,
    animateBlockToPosition,
    audio,
    getBlockGroup,
    addBlockToGroup,
    removeBlockFromGroup,
    createGroup,
    nextGroupId,
  ]);

  useEffect(() => {
    if (isDragging) {
      const handleMouseMove = (e: MouseEvent) => handleGlobalPointerMove(e);
      const handleMouseUp = () => handleGlobalPointerUp();
      const handleTouchMove = (e: TouchEvent) => {
        e.preventDefault();
        handleGlobalPointerMove(e);
      };
      const handleTouchEnd = () => handleGlobalPointerUp();

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });
      document.addEventListener("touchend", handleTouchEnd);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        document.removeEventListener("touchmove", handleTouchMove);
        document.removeEventListener("touchend", handleTouchEnd);
      };
    }
  }, [isDragging, handleGlobalPointerMove, handleGlobalPointerUp]);

  const handleTemplateClick = (template: Block, index: number) => {
    if (isLevelComplete) return;

    const existingBlocks = blocks.filter((b) => !b.isTemplate);
    let newX = 250 + (existingBlocks.length % 5) * 20;
    let newY = 250 + Math.floor(existingBlocks.length / 5) * 20;

    // Ensure the new block doesn't overlap with existing blocks
    let attempts = 0;
    while (attempts < 10) {
      const overlapping = existingBlocks.some(
        (block) =>
          newX < block.x + block.width &&
          newX + template.width > block.x &&
          newY < block.y + block.height &&
          newY + template.height > block.y
      );

      if (!overlapping) break;

      newX += 30;
      newY += 30;
      attempts++;
    }

    // Ensure block stays within canvas bounds
    newX = Math.max(0, Math.min(level.canvasWidth - template.width, newX));
    newY = Math.max(0, Math.min(level.canvasHeight - template.height, newY));

    const newBlock: Block = {
      ...template,
      id: `${template.id}_${nextBlockId}`,
      x: newX,
      y: newY,
      isTemplate: false,
      isDragging: false,
    };

    setBlocks((prev) => [...prev, newBlock]);
    setNextBlockId((prev) => prev + 1);

    setTemplateUsageCount((prev) => ({
      ...prev,
      [template.id]: (prev[template.id] || 0) + 1,
    }));

    audio.playCreateSound();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-800";
      case "Medium":
        return "bg-yellow-100 text-yellow-800";
      case "Hard":
        return "bg-orange-100 text-orange-800";
      case "Expert":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getLocalizedDifficulty = (difficulty: string): string => {
    switch (difficulty) {
      case "Easy":
        return t.easy;
      case "Medium":
        return t.medium;
      case "Hard":
        return t.hard;
      case "Expert":
        return t.expert;
      default:
        return difficulty;
    }
  };

  const getBlockStyle = (block: Block): React.CSSProperties => {
    const isDraggedBlock = draggedBlock?.id === block.id;
    const isDropTargetBlock = dropTarget?.id === block.id;
    const blockGroup = getBlockGroup(block.id);
    const isDraggedGroupBlock =
      blockGroup && draggedGroup?.id === blockGroup.id;

    return {
      position: "absolute",
      left: `${block.x}px`,
      top: `${block.y}px`,
      width: `${block.width}px`,
      height: `${block.height}px`,
      backgroundColor: block.image ? "transparent" : block.color, // Make background transparent if image exists
      backgroundImage: block.image ? `url(${block.image})` : undefined, // Set background image if provided
      backgroundSize: "cover", // Cover the entire block with the image
      backgroundPosition: "center", // Center the image
      border: isDropTargetBlock
        ? "4px dashed #fbbf24"
        : isDraggedBlock || isDraggedGroupBlock
        ? "3px solid #3b82f6"
        : blockGroup
        ? "2px solid #10b981"
        : "2px solid #1e293b",
      borderRadius: "8px",
      cursor: "grab",
      userSelect: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "12px",
      fontWeight: "bold",
      color: "white",
      textShadow: "1px 1px 2px rgba(0,0,0,0.8)",
      boxShadow:
        isDraggedBlock || isDraggedGroupBlock
          ? "8px 8px 15px rgba(0,0,0,0.4)"
          : block.isAnimating && showEffects
          ? "0 0 8px rgba(59, 130, 246, 0.3)"
          : "2px 2px 5px rgba(0,0,0,0.2)",
      transform:
        isDraggedBlock || isDraggedGroupBlock ? "scale(1.05)" : "scale(1)",
      transition: block.isAnimating
        ? "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)"
        : "transform 0.1s ease",
      zIndex:
        isDraggedBlock || isDraggedGroupBlock ? 1000 : blockGroup ? 100 : 10,
      background: block.image
        ? `url(${block.image})` // Use image as background if provided
        : `linear-gradient(135deg, ${block.color} 0%, ${adjustBrightness(
            block.color,
            -20
          )} 100%)`, // Fallback to gradient if no image
    };
  };

  const adjustBrightness = (color: string, amount: number): string => {
    const hex = color.replace("#", "");
    const r = Math.max(
      0,
      Math.min(255, Number.parseInt(hex.substr(0, 2), 16) + amount)
    );
    const g = Math.max(
      0,
      Math.min(255, Number.parseInt(hex.substr(2, 2), 16) + amount)
    );
    const b = Math.max(
      0,
      Math.min(255, Number.parseInt(hex.substr(4, 2), 16) + amount)
    );
    return `#${r.toString(16).padStart(2, "0")}${g
      .toString(16)
      .padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
  };

  return (
    <div
      className={`space-y-4 ${isRTL ? "rtl" : "ltr"}`}
      dir={isRTL ? "rtl" : "ltr"}
    >
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">{t.gameTitle}</h1>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <div className="flex gap-2">
              {LEVELS.map((levelData, index) => (
                <Button
                  key={levelData.id}
                  variant={currentLevel === index ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setCurrentLevel(index);
                    setTemplateUsageCount({});
                  }}
                  className={`relative ${
                    levelCompleted[index] ? "ring-2 ring-green-500" : ""
                  }`}
                >
                  {levelData.id}
                  {levelCompleted[index] && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-2 flex gap-4 text-sm text-muted-foreground">
          <span>
            {t.level} {currentLevel + 1} {t.of} {LEVELS.length}
          </span>
          <span>•</span>
          <span>
            {LEVELS.filter((_, i) => levelCompleted[i]).length} {t.completed}
          </span>
        </div>
      </Card>

      <div className={`flex gap-4 ${isRTL ? "flex-row-reverse" : ""}`}>
        {level.sidebarBlocks && (
          <Card className="p-4">
            <h3 className="text-lg font-semibold mb-4 text-foreground">
              {t.blockLibrary}
            </h3>
            <div className="space-y-4 flex flex-col gap-10 items-center ">
              {level.sidebarBlocks.map((template, index) => (
                <div
                  key={`${template.id}-${index}`}
                  className={`relative cursor-pointer rounded-lg border-2 transition-all duration-200 ${
                    hoveredTemplate === `${index}`
                      ? "border-yellow-400 shadow-lg scale-105"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                  style={{
                    width: `${template.width}px`,
                    height: `${template.height}px`,
                    backgroundColor: template.color,
                    background: `linear-gradient(135deg, ${
                      template.color
                    } 0%, ${adjustBrightness(template.color, -20)} 100%)`,
                    margin: "0 auto",
                  }}
                  onClick={() => handleTemplateClick(template, index)}
                  onMouseEnter={() => {
                    setHoveredTemplate(`${index}`);
                    audio.playHoverSound();
                  }}
                  onMouseLeave={() => setHoveredTemplate(null)}
                >
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-xs font-bold text-center">
                    <div>{t.dragMe}</div>
                    {template.width >= 60 && <div>ME</div>}
                  </div>

                  {/* Usage counter */}
                  {templateUsageCount[template.id] > 0 && (
                    <div
                      className={`absolute -top-2 ${
                        isRTL ? "-left-2" : "-right-2"
                      } bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold`}
                    >
                      {templateUsageCount[template.id]}
                    </div>
                  )}

                  {/* Size indicator */}
                  <div className="absolute -bottom-6 left-0  text-xs text-gray-500">
                    {template.width} x {template.height}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 text-xs text-muted-foreground space-y-1">
              <p>{t.clickTemplates}</p>
              <p>{t.unlimitedCopies}</p>
              <p>{t.numbersShow}</p>
              {Object.keys(templateUsageCount).length > 0 && (
                <div className="mt-2 pt-2 border-t border-border">
                  <p className="font-medium">{t.usageStats}</p>
                  {Object.entries(templateUsageCount).map(
                    ([templateId, count]) => (
                      <p key={templateId} className="text-xs">
                        {templateId}: {count} {t.blocks}
                      </p>
                    )
                  )}
                </div>
              )}
            </div>
          </Card>
        )}

        <div className="flex-1">
          <Card className="p-4">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold text-foreground">
                    {t.levels[level.id]?.name || level.name}
                  </h2>
                  <Badge className={getDifficultyColor(level.difficulty)}>
                    {getLocalizedDifficulty(level.difficulty)}
                  </Badge>
                  {levelCompleted[currentLevel] && (
                    <Badge className="bg-green-100 text-green-800">
                      ✓ {t.completed}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {t.levels[level.id]?.description || level.description}
                </p>
                <p className="text-xs text-muted-foreground font-medium">
                  {t.levels[level.id]?.winDescription ||
                    level.winCondition.description}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCurrentLevel(Math.max(0, currentLevel - 1));
                    setTemplateUsageCount({});
                  }}
                  disabled={currentLevel === 0}
                >
                  {t.previous}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setCurrentLevel(
                      Math.min(LEVELS.length - 1, currentLevel + 1)
                    );
                    setTemplateUsageCount({});
                  }}
                  disabled={currentLevel === LEVELS.length - 1}
                >
                  {t.next}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setBlocks([...level.blocks]);
                    setGroups([]);
                    setTemplateUsageCount({});
                    setNextBlockId(level.blocks.length + 1);
                    setNextGroupId(1);
                    setIsLevelComplete(false);
                    setMoveCount(0);
                    setTimeRemaining(level.timeLimit || null);
                    setGameStartTime(Date.now());
                    setShowVictoryAnimation(false);
                  }}
                >
                  {t.reset}
                </Button>
              </div>
            </div>

            <div className="flex justify-between items-center mb-4 p-3 bg-muted rounded-lg">
              <div className="flex gap-6 text-sm">
                <span>
                  {t.groups}: <strong>{groups.length}</strong>
                </span>
                <span>
                  {t.activeBlocks}:{" "}
                  <strong>{blocks.filter((b) => !b.isTemplate).length}</strong>
                </span>
                {level.maxMoves && (
                  <span
                    className={
                      moveCount > level.maxMoves * 0.8 ? "text-orange-600" : ""
                    }
                  >
                    {t.moves}: <strong>{moveCount}</strong>
                    {level.maxMoves && ` / ${level.maxMoves}`}
                  </span>
                )}
                {timeRemaining !== null && (
                  <span
                    className={
                      timeRemaining < 30
                        ? "text-red-600"
                        : timeRemaining < 60
                        ? "text-orange-600"
                        : ""
                    }
                  >
                    {t.time}: <strong>{formatTime(timeRemaining)}</strong>
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  className={audioEnabled ? "bg-green-100 text-green-800" : ""}
                >
                  {audioEnabled ? "🔊" : "🔇"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowEffects(!showEffects)}
                  className={showEffects ? "bg-blue-100 text-blue-800" : ""}
                >
                  {showEffects ? "✨" : "⚪"}
                </Button>
              </div>
            </div>

            <div
              ref={gameAreaRef}
              className="relative border border-border rounded-md overflow-hidden touch-none"
              style={{
                width: `${level.canvasWidth}px`,
                height: `${level.canvasHeight}px`,
                backgroundColor: "#f8fafc",
                backgroundImage:
                  showVictoryAnimation && showEffects
                    ? `linear-gradient(45deg, #f8fafc 25%, rgba(34, 197, 94, 0.1) 25%, rgba(34, 197, 94, 0.1) 50%, #f8fafc 50%, #f8fafc 75%, rgba(34, 197, 94, 0.1) 75%),
                   linear-gradient(to right, #e2e8f0 1px, transparent 1px),
                   linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)`
                    : `linear-gradient(to right, #e2e8f0 1px, transparent 1px),
                     linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)`,
                backgroundSize:
                  showVictoryAnimation && showEffects
                    ? "40px 40px, 40px 40px, 40px 40px"
                    : "40px 40px, 40px 40px",
              }}
            >
              {dropZone && draggedBlock && (
                <div
                  style={{
                    position: "absolute",
                    left: `${dropZone.x}px`,
                    top: `${dropZone.y}px`,
                    width: `${draggedBlock.width}px`,
                    height: `${draggedBlock.height}px`,
                    backgroundColor: "rgba(59, 130, 246, 0.3)",
                    border: "2px dashed #3b82f6",
                    borderRadius: "8px",
                    zIndex: 500,
                    pointerEvents: "none",
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center text-blue-600 font-bold text-xs">
                    {t.dropHere}
                  </div>
                </div>
              )}

              {/* Blocks */}
              {blocks
                .filter((block) => !block.isTemplate)
                .map((block) => (
                  <div
                    key={block.id}
                    style={getBlockStyle(block)}
                    onMouseDown={(e) => handlePointerDown(e, block)}
                    onTouchStart={(e) => handlePointerDown(e, block)}
                  >
                    <div className="flex flex-col items-center justify-center">
                      <div>{block.id}</div>
                      {getBlockGroup(block.id) && (
                        <div className="text-xs text-green-200">
                          G{getBlockGroup(block.id)?.id.split("_")[1]}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

              {/* Victory overlay */}
              {isLevelComplete && (
                <div className="absolute inset-0 bg-black *:text-green-400 bg-opacity-70 flex flex-col items-center justify-center text-white z-100">
                  <h2 className="text-5xl font-bold mb-4">{t.levelComplete}</h2>
                  <p className="text-2xl mb-2">
                    {t.moves}: {moveCount}
                  </p>
                  {level.timeLimit && (
                    <p className="text-2xl">
                      {t.time}:{" "}
                      {Math.max(0, level.timeLimit - (timeRemaining || 0))}s
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <div className="text-sm text-muted-foreground space-y-1">
                <p>{t.instructionDrag}</p>
                <p>{t.instructionHover}</p>
                <p>{t.instructionGroups}</p>
                <p>{t.instructionTemplates}</p>
                {isDragging && draggedGroup && (
                  <p className="text-primary">
                    {t.movingGroup} {draggedGroup.blocks.length} {t.blocks}...
                  </p>
                )}
                {isDragging && draggedBlock && !draggedGroup && dropZone && (
                  <p className="text-primary">
                    {t.dropZone} {dropZone.direction} {t.of}{" "}
                    {dropZone.targetBlock.id}
                  </p>
                )}
                {isDragging && draggedBlock && !draggedGroup && !dropZone && (
                  <p className="text-primary">{t.draggingSingle}</p>
                )}

                {level.maxMoves &&
                  moveCount >= level.maxMoves &&
                  !isLevelComplete && (
                    <p className="text-red-600 font-medium">{t.outOfMoves}</p>
                  )}
                {timeRemaining === 0 && !isLevelComplete && (
                  <p className="text-red-600 font-medium">{t.timeUp}</p>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
