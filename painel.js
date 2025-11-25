function Painel(context, nave) {
   this.context = context;
   this.nave = nave;
   this.spritesheet = new Spritesheet(context, nave.imagem, 3, 2);
}
Painel.prototype = {
   atualizar: function() {
      
   },
   desenhar: function() {
      // Reduz o desenho pela metade
      this.context.scale(0.5, 0.5);
      
      var x = 20;
      var y = 20;
      
      for (var i = 1; i <= this.nave.vidasExtras; i++) {
         this.spritesheet.desenhar(x, y);
         x += 40;
      }
      
      // Torna a dobrar
      this.context.scale(2, 2);
      var ctx = this.context;
      ctx.save();
      ctx.fillStyle = 'black';
      ctx.font = '18px sans-serif';

      // ⏳ Calcula tempo atual (em segundos)
      if (tempoInicio) {
         tempoAtual = ((new Date().getTime() - tempoInicio) / 1000).toFixed(1);
      }

      // 🏆 Atualiza recorde se necessário
      if (tempoAtual > recorde) {
         recorde = tempoAtual;
         localStorage.setItem("recordeTempo", recorde);
      }

      // Exibe informações
      
      
      ctx.fillText("Tempo: " + tempoAtual + "s", 20, 80);

      ctx.restore();
   }
 
   
}