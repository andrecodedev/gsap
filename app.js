// Registra o ScrollTrigger no GSAP para garantir que o plugin funcione corretamente
gsap.registerPlugin(ScrollTrigger);

// 1. TIMELINE DE ENTRADA DO HERO
// Usamos uma timeline para sequenciar as animações de carregamento inicial
const heroTimeline = gsap.timeline({
    defaults: {
        ease: "power4.out", // Curva de aceleração suave de alto impacto
        duration: 1.2
    }
});

// Executa a sequência de animação ao carregar
window.addEventListener("DOMContentLoaded", () => {
    // 1.1 Anima a navbar (slide down + fade in)
    heroTimeline.from(".nav-bar", {
        y: -50,
        opacity: 0,
        duration: 1
    });

    // 1.2 Anima as linhas do título principal com efeito de reveal
    // Usamos 'stagger' para criar um pequeno atraso (0.15s) entre cada linha
    heroTimeline.from(".title-line", {
        y: 80,
        opacity: 0,
        stagger: 0.15
    }, "-=0.6"); // Inicia 0.6s antes do fim da animação anterior

    // 1.3 Anima o subtítulo e os botões de ação (fade + slide up)
    heroTimeline.from(".hero-subtitle, .hero-cta-group", {
        y: 30,
        opacity: 0,
        stagger: 0.1
    }, "-=0.8");

    // 1.4 Anima o card visual na direita (slide in da direita + fade in)
    heroTimeline.from(".visual-card", {
        x: 100,
        opacity: 0,
        rotate: 2, // Pequena rotação para dar dinamismo 3D
        duration: 1.5
    }, "-=1");
});

// 2. HORIZONTAL SCROLL COM SCROLLTRIGGER
// Este é o efeito clássico de sites como o do Lando Norris: o scroll vertical move a tela horizontalmente
const horizontalSection = document.querySelector(".horizontal-section");
const pinWrap = document.querySelector(".pin-wrap");
const cardsContainer = document.querySelector(".cards-container");

if (horizontalSection && pinWrap && cardsContainer) {
    // Calculamos a distância que a seção precisa se mover horizontalmente
    // Distância = largura total da linha horizontal - a largura visível da janela (viewport)
    const getScrollAmount = () => {
        let cardsWidth = pinWrap.scrollWidth;
        return -(cardsWidth - window.innerWidth);
    };

    gsap.to(pinWrap, {
        x: getScrollAmount,
        ease: "none", // Sem aceleração para que o movimento acompanhe exatamente o dedo no scroll
        scrollTrigger: {
            trigger: horizontalSection,
            pin: true, // "Prende" a tela no lugar enquanto a animação ocorre
            scrub: 1, // Sincroniza o progresso da animação com a barra de rolagem (1 = suavização de 1s)
            start: "top top", // Inicia quando o topo da seção atinge o topo da janela
            end: () => `+=${pinWrap.scrollWidth - window.innerWidth}`, // Termina quando deslizar tudo
            invalidateOnRefresh: true, // Recalcula valores em caso de redimensionamento da janela
        }
    });
}

// 3. TEXT REVEAL DE TEXTO PALAVRA POR PALAVRA
// Vamos dividir dinamicamente o texto em spans para animar o opacity/cor de cada palavra no scroll
const revealText = document.querySelector(".reveal-text");
if (revealText) {
    const textContent = revealText.textContent;
    // Divide o texto por espaços e envolve cada palavra em um span
    revealText.innerHTML = textContent
        .split(" ")
        .map(word => `<span class="reveal-word" style="display:inline-block; transition: color 0.2s;">${word}</span>`)
        .join(" ");

    // Anima o preenchimento de cor das palavras à medida que rola
    gsap.fromTo(".reveal-word", 
        { color: "rgba(255, 255, 255, 0.2)" }, // Estado inicial (opaco/escuro)
        { 
            color: "rgba(255, 255, 255, 1)", // Estado final (branco brilhante)
            stagger: 0.1, // Anima uma palavra após a outra
            scrollTrigger: {
                trigger: revealText,
                start: "top 80%", // Inicia quando o topo do parágrafo está a 80% da altura da janela
                end: "top 30%", // Termina quando atinge 30% da tela
                scrub: true,
            }
        }
    );
}

// 4. ANIMAÇÃO DE CONTADORES NUMÉRICOS (STATS)
const statNumbers = document.querySelectorAll(".stat-num");
statNumbers.forEach(stat => {
    const targetValue = parseFloat(stat.getAttribute("data-target"));
    
    // Objeto temporário para o GSAP animar a propriedade numérica
    const numObj = { val: 0 };
    
    gsap.to(numObj, {
        val: targetValue,
        duration: 2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: stat,
            start: "top 85%", // Dispara quando o número entra na tela
            toggleActions: "play none none none" // Roda apenas uma vez quando entra
        },
        onUpdate: () => {
            // Atualiza o texto do elemento. Se for decimal, mantém 1 casa decimal.
            if (Number.isInteger(targetValue)) {
                stat.textContent = Math.floor(numObj.val);
            } else {
                stat.textContent = numObj.val.toFixed(1);
            }
        }
    });
});

// 5. ANIMAÇÃO DE ASSINATURA AUTO-DESENHÁVEL (ESTILO LANDO NORRIS)
const signatureSection = document.querySelector(".signature-section");
const signaturePaths = document.querySelectorAll(".signature-path");

if (signatureSection && signaturePaths.length > 0) {
    // Definimos o estado inicial de cada traço do SVG de forma independente
    signaturePaths.forEach(path => {
        const pathLength = path.getTotalLength();
        gsap.set(path, {
            strokeDasharray: pathLength,
            strokeDashoffset: pathLength
        });
    });

    // Criamos uma timeline dedicada com pin para que o usuário sinta que está "escrevendo" ao rolar a página
    const sigTimeline = gsap.timeline({
        scrollTrigger: {
            trigger: signatureSection,
            start: "top top", // Prende a seção na tela assim que o topo dela atinge o topo do viewport
            end: "+=1600", // Espaço de scroll para escrever o nome completo
            pin: true, // Fixa o elemento na tela
            scrub: 1.5, // Suavização alta para dar fluidez à escrita
            invalidateOnRefresh: true
        }
    });

    // 5.1 Reduzimos o offset para 0 para revelar cada linha sequencialmente (efeito de escrita real)
    // Animamos um por um na timeline para controlar a velocidade de cada parte do nome
    signaturePaths.forEach((path, index) => {
        const isShortStroke = index === 1 || index === 3; // O acento do 'é' e o traço do 't' são movimentos rápidos
        sigTimeline.to(path, {
            strokeDashoffset: 0,
            duration: isShortStroke ? 0.4 : 2, // Movimentos longos levam 2s, traços rápidos levam 0.4s
            ease: isShortStroke ? "none" : "power1.inOut" // Aceleração suave imitando escrita humana
        });
    });

    // 5.2 Fazemos o nome acender com fade in suave ao final da assinatura
    sigTimeline.to(".signature-name", {
        opacity: 1,
        y: -10, // Pequeno slide up sutil
        duration: 1,
        ease: "power2.out"
    }, "-=0.3"); // Inicia logo após a conclusão do último traço
}
