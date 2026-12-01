(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/cookie.js
  var require_cookie = __commonJS({
    "src/cookie.js"(exports, module) {
      module.exports = {
        /**
         * Create a new cookie
         */
        create: function(name, value, days) {
          var d = /* @__PURE__ */ new Date();
          d.setTime(d.getTime() + days * 24 * 60 * 60 * 1e3);
          var expires = "expires=" + d.toGMTString();
          document.cookie = name + "=" + value + "; " + expires;
        },
        /**
         * Read an existing cookie
         * @param name
         * @returns {*}
         */
        read: function(name) {
          name = name + "=";
          var cookies = document.cookie.split(";");
          for (var i = 0; i < cookies.length; i++) {
            var cookie = cookies[i].trim();
            if (cookie.indexOf(name) === 0) {
              return cookie.substring(name.length, cookie.length);
            }
          }
          return false;
        },
        /**
         * Remove an existing cookie
         * @param name
         */
        remove: function(name) {
          this.create(name, "", -1);
        }
      };
    }
  });

  // src/game.js
  var require_game = __commonJS({
    "src/game.js"(exports, module) {
      var cookie = require_cookie();
      var game = function(options) {
        this.started = false;
        this.disabled = false;
        this.score = 0;
        this.settings = $.extend({ inst: false }, options);
        this.inst = this.settings.inst;
        if (!this.inst) {
          throw new Error("A Game Instance Must Be Supplied");
        }
        this.ui = {
          canvas: $("#canvas"),
          currentScore: $("#score"),
          userScore: $("#highScore")
        };
        this.key = {
          user: this.inst.name + "_user"
        };
        this.$canvas = this.inst.$canvas;
        this.updateScore();
        this.bindEvents();
      };
      game.prototype.start = function() {
        this.started = true;
        this.inst.start();
      };
      game.prototype.bindEvents = function() {
        $(document).on("keydown", this.onKeydown.bind(this));
        $(window).on("resize", this.onResize.bind(this));
        this.inst.onRestart = this.onGameRestart.bind(this);
        this.inst.onScore = this.onGameScore.bind(this);
      };
      game.prototype.play = function() {
        this.started = true;
        this.inst.play();
      };
      game.prototype.pause = function() {
        this.started = false;
        this.inst.pause();
      };
      game.prototype.enableGame = function() {
        this.disabled = false;
        this.$canvas.show();
        this.play();
      };
      game.prototype.disableGame = function() {
        this.disabled = true;
        this.$canvas.hide();
        this.pause();
      };
      game.prototype.saveGame = function(score) {
        var highScore = cookie.read(this.key.user) || 0;
        if (!highScore || highScore && score > highScore) {
          try {
            cookie.create(this.key.user, score);
          } catch (error) {
            console.log(error);
          }
        }
      };
      game.prototype.updateScore = function(score) {
        this.updateScoreUI(score || 0);
        this.ui.userScore.text(cookie.read(this.key.user) || "000");
      };
      game.prototype.updateScoreUI = function(score) {
        this.ui.currentScore.text(score.toString().padStart(3, "0"));
      };
      game.prototype.onGameScore = function(score) {
        this.updateScoreUI(score);
      };
      game.prototype.onGameRestart = function(score) {
        this.saveGame(score);
        this.updateScore();
      };
      game.prototype.toggleGame = function() {
        if (this.disabled) {
          this.enableGame();
        } else {
          this.disableGame();
        }
      };
      game.prototype.onResize = function() {
        if (typeof this.inst.onResize === "function") {
          this.inst.onResize(window.innerHeight, window.innerWidth);
        }
      };
      game.prototype.onKeydown = function(event) {
        switch (event.keyCode) {
          case 38:
            this.inst.queueDirection(this.inst.DIRECTIONS.UP);
            break;
          case 40:
            this.inst.queueDirection(this.inst.DIRECTIONS.DOWN);
            break;
          case 37:
            this.inst.queueDirection(this.inst.DIRECTIONS.LEFT);
            break;
          case 39:
            this.inst.queueDirection(this.inst.DIRECTIONS.RIGHT);
            break;
          case 82:
            this.inst.restart();
            break;
          case 32:
            if (!this.disabled) {
              if (this.started) {
                this.pause();
              } else {
                this.play();
              }
            }
            break;
        }
      };
      module.exports = game;
    }
  });

  // src/snake.js
  var require_snake = __commonJS({
    "src/snake.js"(exports, module) {
      function food(options) {
        this.options = options || {};
        this.width = this.options.width ? this.options.width : 10;
        this.x = this.options.x ? this.options.x : 0;
        this.y = this.options.y ? this.options.y : 0;
      }
      food.prototype.draw = function(context) {
        context.fillStyle = "#445948";
        context.fillRect(this.x * this.width, this.y * this.width, this.width, this.width);
      };
      function piece(options) {
        this.options = options || {};
        this.width = this.options.width ? this.options.width : 10;
        this.x = this.options.x ? this.options.x : 0;
        this.y = this.options.y ? this.options.y : 0;
      }
      piece.prototype.updatePosition = function(x, y) {
        this.x = x;
        this.y = y;
      };
      piece.prototype.draw = function(context) {
        context.fillStyle = "#445948";
        context.fillRect(this.x * this.width, this.y * this.width, this.width, this.width);
      };
      var snake = function(options) {
        this.score = 0;
        this.started = false;
        this.fps = 10;
        this.$canvas = $("canvas");
        this.canvas = this.$canvas[0];
        this.context = this.canvas.getContext("2d");
        if (this.$canvas.data("full-screen")) {
          this.canvas.width = window.innerWidth;
          this.canvas.height = window.innerHeight;
        }
        this.pieces = [];
        this.food = [];
        this.settings = $.extend({
          snakePixels: 14,
          snakeSize: 3,
          timeout: 4e3
        }, options);
        this.DIRECTIONS = {
          UP: 0,
          DOWN: 2,
          LEFT: 1,
          RIGHT: 3
        };
        this.direction = this.DIRECTIONS.RIGHT;
        this.directionQueue = [];
      };
      snake.prototype.setOptions = function(options) {
        $.extend(this.settings, options);
      };
      snake.prototype.start = function() {
        this.started = true;
        this.create();
        this.createFood();
        this.play();
      };
      snake.prototype.reset = function() {
        this.started = false;
        this.score = 0;
        this.directionQueue = [];
        this.direction = this.DIRECTIONS.RIGHT;
        this.pieces = [];
        this.food = [];
        this.fps = 10;
        if (this.animationTimeout) {
          clearTimeout(this.animationTimeout);
        }
      };
      snake.prototype.restart = function() {
        if (typeof this.onRestart === "function") {
          this.onRestart(this.score);
        }
        this.reset();
        this.start();
      };
      snake.prototype.play = function() {
        this.started = true;
        if (typeof this.animationLoop === "function") {
          this.animationLoop();
        }
      };
      snake.prototype.pause = function() {
        this.started = false;
      };
      snake.prototype.lose = function() {
        this.pause();
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.context.font = "30px nokiafc22";
        this.context.fillStyle = "#445948";
        this.context.textAlign = "center";
        this.context.fillText("GAME OVER!", this.canvas.width / 2, this.canvas.height / 2);
        setTimeout(this.restart.bind(this), this.settings.timeout);
      };
      snake.prototype.queueDirection = function(direction) {
        if (this.started && this.directionQueue[this.directionQueue.length - 1] !== direction) {
          this.directionQueue.push(direction);
        }
      };
      snake.prototype.onResize = function(height, width) {
        this.canvas.width = width;
        this.canvas.height = height;
      };
      snake.prototype.create = function() {
        for (var x = 0; x < this.settings.snakeSize; x++) {
          this.pieces.push(new piece({
            x: 1,
            y: 1,
            width: this.settings.snakePixels
          }));
        }
      };
      snake.prototype.createFood = function() {
        this.food.push(new food({
          x: Math.round(Math.random() * (this.canvas.width - this.settings.snakePixels) / this.settings.snakePixels),
          y: Math.round(Math.random() * (this.canvas.height - this.settings.snakePixels) / this.settings.snakePixels),
          width: this.settings.snakePixels,
          color: "#fff"
        }));
      };
      snake.prototype.getDirection = function() {
        var direction;
        while (typeof direction === "undefined" || (this.direction - direction + 4) % 4 === 2) {
          if (this.directionQueue.length > 0) {
            direction = this.directionQueue.shift();
          } else {
            direction = this.direction;
          }
        }
        return direction;
      };
      snake.prototype.isWallCollision = function(x, y) {
        var isTopCollision = y === -1, isRightCollision = x >= this.canvas.width / this.settings.snakePixels, isBottomCollision = y >= this.canvas.height / this.settings.snakePixels, isLeftCollision = x === -1;
        return isTopCollision || isRightCollision || isBottomCollision || isLeftCollision;
      };
      snake.prototype.isSelfCollision = function(x, y) {
        for (var i = 0; i < this.pieces.length; i++) {
          if (this.pieces[i].x == x && this.pieces[i].y == y) {
            return true;
          }
        }
        return false;
      };
      snake.prototype.isFoodCollision = function(x, y) {
        var found = false;
        this.food.forEach(function(food2) {
          if (x == food2.x && y == food2.y) {
            found = true;
          }
        });
        return found;
      };
      snake.prototype.removeFood = function(x, y) {
        var self = this;
        this.food.forEach(function(food2, ix) {
          if (x == food2.x && y == food2.y) {
            self.food.splice(ix);
          }
        });
      };
      snake.prototype.scorePoint = function() {
        this.score++;
        if (this.onScore && typeof this.onScore === "function") {
          this.onScore(this.score);
        }
      };
      snake.prototype.drawLoop = function() {
        var self = this;
        this.context.setTransform(1, 0, 0, 1, 0, 0);
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
        var headX = this.pieces[0].x;
        var headY = this.pieces[0].y;
        this.direction = this.getDirection();
        switch (this.direction) {
          case this.DIRECTIONS.LEFT:
            headX--;
            break;
          case this.DIRECTIONS.RIGHT:
            headX++;
            break;
          case this.DIRECTIONS.UP:
            headY--;
            break;
          case this.DIRECTIONS.DOWN:
            headY++;
            break;
        }
        if (this.isWallCollision(headX, headY) || this.isSelfCollision(headX, headY)) {
          this.lose();
        }
        if (this.started) {
          var headShift = null;
          var food2 = this.isFoodCollision(headX, headY);
          if (food2) {
            this.scorePoint();
            if (this.score % 2) {
              this.fps += 0.5;
            }
            if (this.settings.explosion) {
              this.createExplosion(headX, headY, [food2.color, food2.border]);
            }
            this.removeFood(headX, headY);
            this.createFood();
            headShift = new piece({
              x: headX,
              y: headY,
              width: this.settings.snakePixels
            });
          } else {
            headShift = this.pieces.pop();
            headShift.updatePosition(headX, headY);
          }
          this.pieces.unshift(headShift);
        }
        this.pieces.forEach(function(piece2) {
          piece2.draw(self.context);
        });
        this.food.forEach(function(food3) {
          food3.draw(self.context);
        });
      };
      snake.prototype.animationLoop = function() {
        if (this.started) {
          var self = this;
          if (this.animationTimeout) {
            clearTimeout(this.animationTimeout);
          }
          this.animationTimeout = setTimeout(function() {
            self.drawLoop.call(self);
            window.requestAnimationFrame(self.animationLoop.bind(self));
          }, 1e3 / this.fps);
        }
      };
      module.exports = snake;
    }
  });

  // src/index.js
  var require_index = __commonJS({
    "src/index.js"(exports, module) {
      var game = require_game();
      var snake = require_snake();
      var snakeGame = {
        /**
         * Initialize a new Game
         */
        currentGame: new game({
          inst: new snake()
        }),
        /**
         * Start Game and Bind Window Events
         */
        start: function(options) {
          if (options) {
            snakeGame.currentGame.inst.setOptions(options);
          }
          snakeGame.currentGame.start();
          snakeGame.bindEvents();
        },
        /**
         * Bind Window Events
         */
        bindEvents: function() {
          if (this.currentGame.started) {
            $(window).focus(function() {
              if (this.currentGame.started) {
                this.currentGame.play.bind(this.currentGame);
              }
            }.bind(this)).blur(function() {
              if (this.currentGame.started) {
                this.currentGame.pause.bind(this.currentGame);
              }
            }.bind(this));
          }
        }
      };
      if (typeof module !== "undefined" && !window) {
        module.exports = ResponsiveSnake;
      } else if (typeof window !== "undefined") {
        window.snakeGame = snakeGame;
      }
    }
  });
  require_index();
})();
